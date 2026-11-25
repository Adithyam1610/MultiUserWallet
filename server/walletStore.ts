import crypto from 'node:crypto';
import type {
  CategoryConfig,
  RecipientOption,
  TransactionRecord,
  UserCategory,
  UserProfile,
  WalletSummary,
} from '../src/types.ts';

export class WalletError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = 'WalletError';
    this.statusCode = statusCode;
  }
}

export const CATEGORY_CONFIGS: Record<UserCategory, CategoryConfig> = {
  standard: {
    id: 'standard',
    label: 'Standard',
    tagline: 'Ideal for everyday personal digital wallet needs.',
    singleDepositLimit: 2500,
    singleTransferLimit: 500,
    singleWithdrawLimit: 500,
    dailyLimit: 1500,
    maxBalance: 10000,
    privileges: [
      'Standard transfer queue',
      'Up to $500 single transfer',
      '$1,500 daily outgoing limit',
      'Standard customer support',
    ],
  },
  premium: {
    id: 'premium',
    label: 'Premium',
    tagline: 'Higher limits, faster processing and priority assistance.',
    singleDepositLimit: 10000,
    singleTransferLimit: 2500,
    singleWithdrawLimit: 2000,
    dailyLimit: 7500,
    maxBalance: 50000,
    privileges: [
      'Priority transfer processing',
      'Up to $2,500 single transfer',
      '$7,500 daily outgoing limit',
      'Priority email & ticket support',
    ],
  },
  business: {
    id: 'business',
    label: 'Business',
    tagline: 'Enterprise-grade limits with real-time settlement and dedicated care.',
    singleDepositLimit: 50000,
    singleTransferLimit: 15000,
    singleWithdrawLimit: 10000,
    dailyLimit: 30000,
    maxBalance: 200000,
    privileges: [
      'Instant settlement priority',
      'Up to $15,000 single transfer',
      '$30,000 daily outgoing limit',
      'Dedicated account manager',
    ],
  },
};

interface StoredUser extends UserProfile {
  passwordHash: string;
}

class WalletStore {
  private users = new Map<string, StoredUser>();
  private transactions = new Map<string, TransactionRecord[]>();
  private idempotencyKeys = new Map<string, any>();
  private nextAccountNumber = 1004;

  constructor() {
    this.seedDemoUsers();
  }

  private hashPassword(password: string): string {
    return crypto.createHash('sha256').update(password).digest('hex');
  }

  private seedDemoUsers(): void {
    const demoSeed = [
      {
        id: 'usr_alice_1001',
        accountNumber: 'BV-1001',
        fullName: 'Alice Johnson',
        email: 'alice@bluevault.demo',
        password: 'Password123!',
        category: 'standard' as UserCategory,
        balance: 1850.0,
      },
      {
        id: 'usr_marcus_1002',
        accountNumber: 'BV-1002',
        fullName: 'Marcus Chen',
        email: 'marcus@bluevault.demo',
        password: 'Password123!',
        category: 'premium' as UserCategory,
        balance: 8420.5,
      },
      {
        id: 'usr_elena_1003',
        accountNumber: 'BV-1003',
        fullName: 'Elena Rostova',
        email: 'elena@bluevault.demo',
        password: 'Password123!',
        category: 'business' as UserCategory,
        balance: 34750.0,
      },
    ];

    for (const d of demoSeed) {
      const now = new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString();
      const user: StoredUser = {
        id: d.id,
        accountNumber: d.accountNumber,
        fullName: d.fullName,
        email: d.email.toLowerCase(),
        passwordHash: this.hashPassword(d.password),
        category: d.category,
        balance: d.balance,
        createdAt: now,
      };
      this.users.set(user.id, user);

      // Initial transaction
      const initTx: TransactionRecord = {
        id: `tx_${crypto.randomUUID().slice(0, 8)}`,
        referenceCode: `REF-${Math.floor(100000 + Math.random() * 900000)}`,
        userId: user.id,
        type: 'deposit',
        amount: d.balance,
        balanceAfter: d.balance,
        counterpartyName: 'System Reserve',
        counterpartyAccount: 'SYS-INIT',
        note: 'Initial account funding',
        status: 'Completed',
        createdAt: now,
      };
      this.transactions.set(user.id, [initTx]);
    }
  }

  public getUserById(id: string): UserProfile | undefined {
    const user = this.users.get(id);
    if (!user) return undefined;
    const { passwordHash: _, ...profile } = user;
    return profile;
  }

  public async registerUser(payload: {
    fullName: string;
    email: string;
    password: string;
    category: UserCategory;
  }): Promise<UserProfile> {
    const emailNorm = payload.email.trim().toLowerCase();
    for (const u of this.users.values()) {
      if (u.email === emailNorm) {
        throw new WalletError('An account with this email address already exists.', 409);
      }
    }

    const id = `usr_${crypto.randomUUID().slice(0, 10)}`;
    const accountNumber = `BV-${this.nextAccountNumber++}`;
    const newUser: StoredUser = {
      id,
      accountNumber,
      fullName: payload.fullName.trim(),
      email: emailNorm,
      passwordHash: this.hashPassword(payload.password),
      category: payload.category,
      balance: 0.0,
      createdAt: new Date().toISOString(),
    };

    this.users.set(newUser.id, newUser);
    this.transactions.set(newUser.id, []);

    const { passwordHash: _, ...profile } = newUser;
    return profile;
  }

  public authenticateUser(email: string, password: string): UserProfile {
    const emailNorm = email.trim().toLowerCase();
    const hash = this.hashPassword(password);
    for (const u of this.users.values()) {
      if (u.email === emailNorm && u.passwordHash === hash) {
        const { passwordHash: _, ...profile } = u;
        return profile;
      }
    }
    throw new WalletError('Invalid email or password.', 401);
  }

  public getWalletSummary(userId: string): WalletSummary {
    const user = this.users.get(userId);
    if (!user) {
      throw new WalletError('User not found.', 404);
    }

    const cfg = CATEGORY_CONFIGS[user.category] || CATEGORY_CONFIGS.standard;
    const userTxs = this.transactions.get(userId) || [];

    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

    let moneyReceived = 0;
    let moneySent = 0;
    let dailyUsed = 0;

    for (const tx of userTxs) {
      if (tx.type === 'deposit' || tx.type === 'transfer_received') {
        moneyReceived += tx.amount;
      } else if (tx.type === 'transfer_sent' || tx.type === 'withdrawal') {
        moneySent += tx.amount;
        const txTime = new Date(tx.createdAt).getTime();
        if (txTime >= startOfDay) {
          dailyUsed += tx.amount;
        }
      }
    }

    const dailyLimit = cfg.dailyLimit;
    const dailyRemaining = Math.max(0, dailyLimit - dailyUsed);

    return {
      balance: user.balance,
      totalTransactions: userTxs.length,
      moneyReceived,
      moneySent,
      dailyUsed,
      dailyLimit,
      dailyRemaining,
      categoryConfig: cfg,
    };
  }

  public listRecipients(currentUserId: string): RecipientOption[] {
    const results: RecipientOption[] = [];
    for (const u of this.users.values()) {
      if (u.id !== currentUserId) {
        results.push({
          id: u.id,
          accountNumber: u.accountNumber,
          fullName: u.fullName,
          email: u.email,
          category: u.category,
        });
      }
    }
    return results;
  }

  public getTransactions(userId: string): TransactionRecord[] {
    const txs = this.transactions.get(userId) || [];
    return [...txs].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  public async deposit(params: {
    userId: string;
    amount: number;
    sourceLabel: string;
    note: string;
    idempotencyKey?: string;
  }): Promise<{ transaction: TransactionRecord; user: UserProfile }> {
    if (params.idempotencyKey && this.idempotencyKeys.has(params.idempotencyKey)) {
      return this.idempotencyKeys.get(params.idempotencyKey);
    }

    const user = this.users.get(params.userId);
    if (!user) throw new WalletError('User not found.', 404);

    const amount = Number(params.amount);
    if (isNaN(amount) || amount <= 0) {
      throw new WalletError('Deposit amount must be strictly greater than $0.00.');
    }

    const cfg = CATEGORY_CONFIGS[user.category];
    if (amount > cfg.singleDepositLimit) {
      throw new WalletError(
        `Amount exceeds your ${cfg.label} single deposit limit of $${cfg.singleDepositLimit.toLocaleString()}.`
      );
    }

    if (user.balance + amount > cfg.maxBalance) {
      throw new WalletError(
        `Deposit would exceed your maximum wallet balance capacity of $${cfg.maxBalance.toLocaleString()}.`
      );
    }

    user.balance += amount;

    const tx: TransactionRecord = {
      id: `tx_${crypto.randomUUID().slice(0, 8)}`,
      referenceCode: `DEP-${Math.floor(100000 + Math.random() * 900000)}`,
      userId: user.id,
      type: 'deposit',
      amount,
      balanceAfter: user.balance,
      counterpartyName: params.sourceLabel || 'Linked Bank Account',
      counterpartyAccount: 'EXTERNAL',
      note: params.note || 'Wallet deposit',
      status: 'Completed',
      createdAt: new Date().toISOString(),
    };

    this.transactions.get(user.id)?.push(tx);

    const { passwordHash: _, ...profile } = user;
    const res = { transaction: tx, user: profile };
    if (params.idempotencyKey) {
      this.idempotencyKeys.set(params.idempotencyKey, res);
    }
    return res;
  }

  public async transfer(params: {
    senderId: string;
    recipientIdentifier: string;
    amount: number;
    note: string;
    idempotencyKey?: string;
  }): Promise<{ transaction: TransactionRecord; user: UserProfile; recipient: UserProfile }> {
    if (params.idempotencyKey && this.idempotencyKeys.has(params.idempotencyKey)) {
      return this.idempotencyKeys.get(params.idempotencyKey);
    }

    const sender = this.users.get(params.senderId);
    if (!sender) throw new WalletError('Sender account not found.', 404);

    const amount = Number(params.amount);
    if (isNaN(amount) || amount <= 0) {
      throw new WalletError('Transfer amount must be strictly greater than $0.00.');
    }

    // Find recipient by ID, email, or AccountNumber
    let recipient: StoredUser | undefined;
    const target = params.recipientIdentifier.trim().toLowerCase();
    for (const u of this.users.values()) {
      if (
        u.id === params.recipientIdentifier ||
        u.accountNumber.toLowerCase() === target ||
        u.email.toLowerCase() === target
      ) {
        recipient = u;
        break;
      }
    }

    if (!recipient) {
      throw new WalletError(`Recipient "${params.recipientIdentifier}" was not found.`);
    }

    if (recipient.id === sender.id) {
      throw new WalletError('You cannot transfer money to your own wallet account.');
    }

    const senderCfg = CATEGORY_CONFIGS[sender.category];
    const recipientCfg = CATEGORY_CONFIGS[recipient.category];

    if (amount > senderCfg.singleTransferLimit) {
      throw new WalletError(
        `Amount exceeds your ${senderCfg.label} single transfer limit of $${senderCfg.singleTransferLimit.toLocaleString()}.`
      );
    }

    const summary = this.getWalletSummary(sender.id);
    if (amount > summary.dailyRemaining) {
      throw new WalletError(
        `Amount exceeds your remaining daily limit of $${summary.dailyRemaining.toLocaleString()}.`
      );
    }

    if (sender.balance < amount) {
      throw new WalletError(
        `Insufficient wallet balance. Available balance is $${sender.balance.toFixed(2)}.`
      );
    }

    if (recipient.balance + amount > recipientCfg.maxBalance) {
      throw new WalletError(
        `Recipient wallet cannot receive this amount due to their tier balance limit ($${recipientCfg.maxBalance.toLocaleString()}).`
      );
    }

    // Atomic execution
    sender.balance -= amount;
    recipient.balance += amount;

    const ref = `TRF-${Math.floor(100000 + Math.random() * 900000)}`;
    const now = new Date().toISOString();

    const senderTx: TransactionRecord = {
      id: `tx_${crypto.randomUUID().slice(0, 8)}`,
      referenceCode: ref,
      userId: sender.id,
      type: 'transfer_sent',
      amount,
      balanceAfter: sender.balance,
      counterpartyName: recipient.fullName,
      counterpartyAccount: recipient.accountNumber,
      note: params.note || `Transfer to ${recipient.fullName}`,
      status: 'Completed',
      createdAt: now,
    };
    this.transactions.get(sender.id)?.push(senderTx);

    const recipientTx: TransactionRecord = {
      id: `tx_${crypto.randomUUID().slice(0, 8)}`,
      referenceCode: ref,
      userId: recipient.id,
      type: 'transfer_received',
      amount,
      balanceAfter: recipient.balance,
      counterpartyName: sender.fullName,
      counterpartyAccount: sender.accountNumber,
      note: params.note || `Transfer from ${sender.fullName}`,
      status: 'Completed',
      createdAt: now,
    };
    this.transactions.get(recipient.id)?.push(recipientTx);

    const { passwordHash: _s, ...senderProfile } = sender;
    const { passwordHash: _r, ...recipientProfile } = recipient;

    const res = { transaction: senderTx, user: senderProfile, recipient: recipientProfile };
    if (params.idempotencyKey) {
      this.idempotencyKeys.set(params.idempotencyKey, res);
    }
    return res;
  }

  public async withdraw(params: {
    userId: string;
    amount: number;
    destinationLabel: string;
    note: string;
    idempotencyKey?: string;
  }): Promise<{ transaction: TransactionRecord; user: UserProfile }> {
    if (params.idempotencyKey && this.idempotencyKeys.has(params.idempotencyKey)) {
      return this.idempotencyKeys.get(params.idempotencyKey);
    }

    const user = this.users.get(params.userId);
    if (!user) throw new WalletError('User not found.', 404);

    const amount = Number(params.amount);
    if (isNaN(amount) || amount <= 0) {
      throw new WalletError('Withdrawal amount must be strictly greater than $0.00.');
    }

    const cfg = CATEGORY_CONFIGS[user.category];
    if (amount > cfg.singleWithdrawLimit) {
      throw new WalletError(
        `Amount exceeds your ${cfg.label} single withdrawal limit of $${cfg.singleWithdrawLimit.toLocaleString()}.`
      );
    }

    const summary = this.getWalletSummary(user.id);
    if (amount > summary.dailyRemaining) {
      throw new WalletError(
        `Amount exceeds your remaining daily limit of $${summary.dailyRemaining.toLocaleString()}.`
      );
    }

    if (user.balance < amount) {
      throw new WalletError(
        `Insufficient wallet balance. Available balance is $${user.balance.toFixed(2)}.`
      );
    }

    user.balance -= amount;

    const tx: TransactionRecord = {
      id: `tx_${crypto.randomUUID().slice(0, 8)}`,
      referenceCode: `WTH-${Math.floor(100000 + Math.random() * 900000)}`,
      userId: user.id,
      type: 'withdrawal',
      amount,
      balanceAfter: user.balance,
      counterpartyName: params.destinationLabel || 'Linked Bank Account',
      counterpartyAccount: 'EXTERNAL',
      note: params.note || 'Cash withdrawal',
      status: 'Completed',
      createdAt: new Date().toISOString(),
    };

    this.transactions.get(user.id)?.push(tx);

    const { passwordHash: _, ...profile } = user;
    const res = { transaction: tx, user: profile };
    if (params.idempotencyKey) {
      this.idempotencyKeys.set(params.idempotencyKey, res);
    }
    return res;
  }

  public async updateCategory(userId: string, category: UserCategory): Promise<UserProfile> {
    const user = this.users.get(userId);
    if (!user) throw new WalletError('User not found.', 404);

    if (!CATEGORY_CONFIGS[category]) {
      throw new WalletError('Invalid category selection.', 400);
    }

    user.category = category;
    const { passwordHash: _, ...profile } = user;
    return profile;
  }
}

export const walletStore = new WalletStore();
