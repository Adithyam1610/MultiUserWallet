# BlueVault Digital Wallet ⚡

A modern, concurrency-safe, multi-user digital wallet system supporting role-based transaction limits, deposits, peer-to-peer transfers, withdrawals, and immutable audit logs. Built for full local execution and seamless cloud deployment on **Vercel**.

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
- **Vercel Native**:
  - Configured with `vercel.json` and serverless API handlers in `api/index.ts`.
  - Production Vite React frontend served from `dist/`.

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
├── api/
│   └── index.ts                   # Vercel Serverless Function entry point
├── index.html                     # Vite HTML entry
├── vite.config.ts                 # Vite bundler configuration
├── tsconfig.json                  # TypeScript compiler settings
├── vercel.json                    # Vercel deployment routes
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

## ☁️ Deploying to Vercel

### 1-Click Deployment via GitHub
1. Commit and push this repository to your GitHub account:
   ```bash
   git add .
   git commit -m "feat: BlueVault Digital Wallet setup"
   git push -u origin main
   ```
2. Go to [vercel.com](https://vercel.com) and click **"Add New..."** &rarr; **"Project"**.
3. Import your GitHub repository.
4. Leave settings as default (**Framework Preset: Vite**, **Output Directory: dist**).
5. Click **"Deploy"**. Vercel will build both the frontend and serverless API automatically.
