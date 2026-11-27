import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import type { UserCategory } from './src/types.ts';
import { CATEGORY_CONFIGS, WalletError, walletStore } from './server/walletStore.ts';

const PORT = Number(process.env.PORT) || 3000;
const TOKEN_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 24 * 60 * 60 * 1000;

interface TokenPayload {
  sub: string;
  exp: number;
}

interface AuthenticatedRequest extends Request {
  authUserId?: string;
}

function signSessionToken(userId: string): string {
  const payload: TokenPayload = {
    sub: userId,
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

function verifySessionToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) {
    return null;
  }
  const [encodedPayload, signature] = parts;
  const expectedSig = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(encodedPayload)
    .digest('base64url');

  const sigBuf = Buffer.from(signature);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8')) as TokenPayload;
    if (!parsed.sub || typeof parsed.exp !== 'number' || parsed.exp < Date.now()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  const payload = verifySessionToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Your session has expired. Please sign in again.' });
    return;
  }
  const user = walletStore.getUserById(payload.sub);
  if (!user) {
    res.status(401).json({ error: 'Account not found. Please sign in again.' });
    return;
  }
  req.authUserId = user.id;
  next();
}

function handleRouteError(err: unknown, res: Response): void {
  if (err instanceof WalletError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }
  console.error('Unexpected server error:', err);
  res.status(500).json({ error: 'An unexpected error occurred. Please try again.' });
}

export function createApiRouter(): express.Router {
  const router = express.Router();

  router.get('/health', (_req, res) => {
    res.json({ ok: true });
  });

  router.get('/categories', (_req, res) => {
    res.json({ categories: Object.values(CATEGORY_CONFIGS) });
  });

  router.post('/auth/register', async (req, res) => {
    try {
      const { fullName, email, password, category } = req.body ?? {};
      if (typeof fullName !== 'string' || typeof email !== 'string' || typeof password !== 'string') {
        res.status(400).json({ error: 'Full name, email, and password are required.' });
        return;
      }
      const userCategory: UserCategory =
        category === 'premium' || category === 'business' ? category : 'standard';

      const user = await walletStore.registerUser({
        fullName,
        email,
        password,
        category: userCategory,
      });
      const token = signSessionToken(user.id);
      res.status(201).json({ token, user });
    } catch (err) {
      handleRouteError(err, res);
    }
  });

  router.post('/auth/login', (req, res) => {
    try {
      const { email, password } = req.body ?? {};
      if (typeof email !== 'string' || typeof password !== 'string') {
        res.status(400).json({ error: 'Email and password are required.' });
        return;
      }
      const user = walletStore.authenticateUser(email, password);
      const token = signSessionToken(user.id);
      res.json({ token, user });
    } catch (err) {
      handleRouteError(err, res);
    }
  });

  router.get('/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
    const user = walletStore.getUserById(req.authUserId!);
    if (!user) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    res.json({ user });
  });

  router.get('/wallet/summary', requireAuth, (req: AuthenticatedRequest, res) => {
    try {
      const summary = walletStore.getWalletSummary(req.authUserId!);
      const user = walletStore.getUserById(req.authUserId!);
      res.json({ user, summary });
    } catch (err) {
      handleRouteError(err, res);
    }
  });

  router.get('/wallet/recipients', requireAuth, (req: AuthenticatedRequest, res) => {
    try {
      const recipients = walletStore.listRecipients(req.authUserId!);
      res.json({ recipients });
    } catch (err) {
      handleRouteError(err, res);
    }
  });

  router.get('/transactions', requireAuth, (req: AuthenticatedRequest, res) => {
    try {
      const transactions = walletStore.getTransactions(req.authUserId!);
      res.json({ transactions });
    } catch (err) {
      handleRouteError(err, res);
    }
  });

  router.post('/wallet/deposit', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const { amount, sourceLabel, note, idempotencyKey } = req.body ?? {};
      const parsedAmount = Number(amount);
      const result = await walletStore.deposit({
        userId: req.authUserId!,
        amount: parsedAmount,
        sourceLabel: typeof sourceLabel === 'string' ? sourceLabel : 'Linked Bank Account',
        note: typeof note === 'string' ? note : '',
        idempotencyKey: typeof idempotencyKey === 'string' ? idempotencyKey : '',
      });
      const summary = walletStore.getWalletSummary(req.authUserId!);
      res.status(201).json({ ...result, summary });
    } catch (err) {
      handleRouteError(err, res);
    }
  });

  router.post('/wallet/transfer', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const { recipientIdentifier, amount, note, idempotencyKey } = req.body ?? {};
      if (typeof recipientIdentifier !== 'string' || !recipientIdentifier.trim()) {
        res.status(400).json({ error: 'Please select or enter a recipient.' });
        return;
      }
      const parsedAmount = Number(amount);
      const result = await walletStore.transfer({
        senderId: req.authUserId!,
        recipientIdentifier,
        amount: parsedAmount,
        note: typeof note === 'string' ? note : '',
        idempotencyKey: typeof idempotencyKey === 'string' ? idempotencyKey : '',
      });
      const summary = walletStore.getWalletSummary(req.authUserId!);
      res.status(201).json({ ...result, summary });
    } catch (err) {
      handleRouteError(err, res);
    }
  });

  router.post('/wallet/withdraw', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const { amount, destinationLabel, note, idempotencyKey } = req.body ?? {};
      const parsedAmount = Number(amount);
      const result = await walletStore.withdraw({
        userId: req.authUserId!,
        amount: parsedAmount,
        destinationLabel: typeof destinationLabel === 'string' ? destinationLabel : 'Linked Bank Account',
        note: typeof note === 'string' ? note : '',
        idempotencyKey: typeof idempotencyKey === 'string' ? idempotencyKey : '',
      });
      const summary = walletStore.getWalletSummary(req.authUserId!);
      res.status(201).json({ ...result, summary });
    } catch (err) {
      handleRouteError(err, res);
    }
  });

  router.patch('/profile/category', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const { category } = req.body ?? {};
      if (category !== 'standard' && category !== 'premium' && category !== 'business') {
        res.status(400).json({ error: 'Invalid account category selected.' });
        return;
      }
      const user = await walletStore.updateCategory(req.authUserId!, category);
      const summary = walletStore.getWalletSummary(req.authUserId!);
      res.json({ user, summary });
    } catch (err) {
      handleRouteError(err, res);
    }
  });

  return router;
}

export function createApp(): express.Express {
  const app = express();
  app.use(express.json({ limit: '100kb' }));
  app.use('/api', createApiRouter());
  return app;
}

async function startServer(): Promise<void> {
  const app = createApp();

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BlueVault Digital Wallet running on http://localhost:${PORT}`);
  });
}

// Start if executed directly in Node
if (!process.env.VERCEL) {
  startServer().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}
