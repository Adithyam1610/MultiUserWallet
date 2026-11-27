# BlueVault Digital Wallet ⚡

A modern, concurrency-safe, multi-user digital wallet system supporting role-based transaction limits, deposits, peer-to-peer transfers, withdrawals, and immutable audit logs. Built for local execution and seamless cloud hosting on **Render** (via Docker or native Node.js runtime).

---

## 🚀 Key Capabilities

- **Multi-User Category Tiers**:
  - **Standard**: $2,500 deposit limit · $500 transfer limit · $500 withdraw limit · $1,500 daily limit · $10,000 max balance.
  - **Premium**: $10,000 deposit limit · $2,500 transfer limit · $2,000 withdraw limit · $7,500 daily limit · $50,000 max balance.
  - **Business**: $50,000 deposit limit · $15,000 transfer limit · $10,000 withdraw limit · $30,000 daily limit · $200,000 max balance.
- **Core Wallet Operations**:
  - Instant account funding (Deposit).
  - Atomic peer-to-peer transfers with real-time recipient lookup (Account Number, Email, or Name).
  - Fast withdrawals with destination labelling.
  - Tier upgrade and downgrade with dynamic limit recalculation.
  - Transaction history statements with search, filtering, and timestamping.
- **Security & Integrity**:
  - HMAC-SHA256 authenticated session tokens.
  - Idempotency key tracking to eliminate duplicate submissions.
  - Strict balance conservation and daily outflow limit checks.
- **Render Ready**:
  - Multi-stage `Dockerfile` and `.dockerignore`.
  - Infrastructure-as-code `render.yaml` (Render Blueprint).
  - Built-in `/api/health` healthcheck endpoint.

---

## 👥 Demo Pre-Seeded Accounts

| User | Email | Password | Tier | Account # | Initial Balance |
| :--- | :--- | :--- | :---: | :---: | :---: |
| **Alice Johnson** | `alice@bluevault.demo` | `Password123!` | Standard | `BV-1001` | $1,850.00 |
| **Marcus Chen** | `marcus@bluevault.demo` | `Password123!` | Premium | `BV-1002` | $8,420.50 |
| **Elena Rostova** | `elena@bluevault.demo` | `Password123!` | Business | `BV-1003` | $34,750.00 |

*You can also register a brand new wallet account at any time from the authentication view.*

---

## 🛠️ Project Structure

```
├── src/
│   ├── components/                # React UI views
│   │   ├── AuthView.tsx           # Login / Register with 1-click demo logins
│   │   ├── DashboardView.tsx      # Main account overview & quick actions
│   │   ├── ProfileView.tsx        # Profile & category tier upgrade
│   │   ├── Sidebar.tsx            # Navigation bar & responsive drawer
│   │   ├── TransactionForms.tsx   # Deposit, Transfer, and Withdraw forms
│   │   ├── TransactionHistoryView.tsx # Ledger table with search & filters
│   │   └── WalletBalanceView.tsx  # Balance metrics & category comparison
│   ├── utils/
│   │   └── format.ts              # Currency, date, and label formatting
│   ├── types.ts                   # Domain types & interfaces
│   ├── api.ts                     # Frontend HTTP client & idempotency
│   ├── App.tsx                    # Root UI controller
│   ├── main.tsx                   # React DOM entry point
│   └── index.css                  # Tailwind CSS v4 styling
├── server/
│   └── walletStore.ts             # Concurrency-safe in-memory wallet store
├── server.ts                      # Express API & Vite dev server
├── Dockerfile                     # Multi-stage Docker build for Render
├── .dockerignore                  # Docker ignore rules
├── render.yaml                    # Render Blueprint specification
├── index.html                     # Vite HTML entry
├── vite.config.ts                 # Vite bundler configuration
├── tsconfig.json                  # TypeScript compiler settings
└── package.json                   # Dependencies and scripts
```

---

## 💻 Local Development

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development Server
```bash
npm run dev
# Opens on http://localhost:3000 with Vite HMR + Express API
```

### 3. Build for Production
```bash
npm run build
```

---

## 🚢 Deploying to Render

### Method 1: Deploy with Docker Runtime (Recommended)

1. Commit and push this repository to GitHub:
   ```bash
   git add .
   git commit -m "feat: configure Docker for Render hosting"
   git push -u origin main
   ```
2. Go to your **[Render Dashboard](https://dashboard.render.com)**.
3. Click **"New +" &rarr; "Web Service"**.
4. Connect your GitHub repository (`MultiUserWallet`).
5. Choose runtime: **Docker**.
6. Set the following settings:
   - **Environment**: `Docker`
   - **Region**: Oregon (or your preferred region)
   - **Instance Type**: Free
   - **Health Check Path**: `/api/health`
7. Click **"Deploy Web Service"**.
   Render will build the Docker container using `Dockerfile` and start the service automatically!

---

### Method 2: Deploy with 1-Click Render Blueprint

1. Push this repository to GitHub.
2. In Render, click **"New +" &rarr; "Blueprint"**.
3. Select your repository. Render will automatically read `render.yaml` and configure the service, health check, environment variables, and Docker container with one click!

---

### Method 3: Deploy with Native Node.js Runtime (No Docker required)

If you prefer deploying directly without Docker:
1. In Render, click **"New +" &rarr; "Web Service"**.
2. Select your repository.
3. Choose runtime: **Node**.
4. Set:
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
   - **Health Check Path**: `/api/health`
5. Click **"Deploy Web Service"**.
