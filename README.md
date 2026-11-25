# ⚡ Multi-User Digital Wallet Enterprise System

A high-performance, concurrent **Multi-User Digital Wallet System** engineered in **Java 17+** adhering strictly to Object-Oriented Programming (OOP) paradigms, multithreading synchronization, deadlock-free concurrency control, and Java Collections. 

The project also comes with **full Vercel hosting support** (a modern Web Dashboard + Interactive Console Emulator powered by Vercel Serverless Functions).

---

## 🌟 Key Features

1. **Multi-User Category Tiers with Tailored Policies**:
   - **Standard**: $1,000/tx limit, $2,500/day limit, 0.5% cashback, 1.5% fee, $0 overdraft.
   - **Silver**: $5,000/tx limit, $15,000/day limit, 1.5% cashback, 1.0% fee, $100 overdraft buffer.
   - **Gold**: $20,000/tx limit, $50,000/day limit, 3.0% cashback, 0.5% fee, $500 overdraft buffer, free withdrawals.
   - **Platinum VIP**: $100,000/tx limit, $300,000/day limit, 5.0% cashback, ZERO fees, $2,000 overdraft line, instant priority queue.

2. **Core Financial Wallet Operations**:
   - **Deposit Money**: Instant thread-safe credit to wallet balance.
   - **Withdraw Money**: Daily limit check, fee deduction, and overdraft validation.
   - **Inter-Wallet Transfers**: Atomic transfer with cashback auto-credit to the sender.
   - **Transaction Ledger & Statements**: Immutable timestamped records with fees and counterparty IDs.

3. **Concurrency & Deadlock Prevention**:
   - **Deterministic Lexicographical Lock Ordering**: When accounts A and B transfer simultaneously to each other (A&rarr;B and B&rarr;A), naive locking causes a circular-wait deadlock. This system sorts account identifiers before acquiring locks, mathematically eliminating deadlocks.
   - **Fair ReentrantLocks**: Starvation prevention with FIFO queueing.
   - **Thread-safe Java Collections**: `ConcurrentHashMap` for accounts and `CopyOnWriteArrayList` for audit histories.
   - **Stress Test Suite**: Verifies money conservation across 300+ concurrent operations.

4. **Two Operating Modes**:
   - **Pure Java CLI Application**: Menu-driven terminal interface (`Main.java`).
   - **Vercel Cloud Deployment**: Interactive web dashboard and terminal emulator (`vercel.json` + `api/wallet.js` + `public/`).

---

## 🏛️ Object-Oriented Programming (OOP) Architecture

| OOP Principle | Implementation in Code |
| :--- | :--- |
| **Abstraction** | `UserAccount` and `CashbackPolicy` interfaces hide low-level complexities; `AbstractUserAccount` defines the abstract template for financial transactions. |
| **Inheritance** | `StandardUserAccount`, `SilverUserAccount`, `GoldUserAccount`, and `PlatinumUserAccount` inherit core transaction flow and locking from `AbstractUserAccount`. |
| **Polymorphism** | Dynamic method dispatch evaluates category-specific fees (`calculateFee`), cashbacks (`calculateCashback`), and privilege benefits based on the runtime user tier. |
| **Encapsulation** | Sensitive state (`balance`, `dailySpent`, `lock`) is strictly `private`. Mutators enforce boundary checks; transactions are stored in unmodifiable lists. |
| **Exception Hierarchy** | Custom exceptions: `InsufficientFundsException`, `DailyLimitExceededException`, `TransactionLimitExceededException`, `AccountNotFoundException`, `SelfTransferException`. |

---

## 📂 Project Structure

```
d:\multi-user wallet/
├── pom.xml                                  # Maven project configuration
├── digital-wallet.jar                       # Pre-compiled executable JAR
├── src/
│   ├── main/java/com/wallet/
│   │   ├── Main.java                        # CLI application entry point
│   │   ├── model/                           # Domain entities & tier classes
│   │   │   ├── UserCategory.java            # Tier limits, cashbacks, privileges enum
│   │   │   ├── TransactionType.java         # DEPOSIT, WITHDRAWAL, TRANSFER_OUT/IN, CASHBACK
│   │   │   ├── Transaction.java             # Immutable audit record
│   │   │   ├── UserAccount.java             # Interface contract
│   │   │   ├── AbstractUserAccount.java     # Base class with locking & validation
│   │   │   ├── StandardUserAccount.java     # Standard tier subclass
│   │   │   ├── SilverUserAccount.java       # Silver tier subclass
│   │   │   ├── GoldUserAccount.java         # Gold tier subclass
│   │   │   └── PlatinumUserAccount.java     # Platinum VIP tier subclass
│   │   ├── policy/                          # Dynamic cashback strategies
│   │   ├── exception/                       # Custom wallet exceptions
│   │   ├── repository/                      # Thread-safe ConcurrentHashMap repositories
│   │   ├── service/                         # WalletService with deadlock-free transfers
│   │   ├── concurrency/                     # Multi-threaded stress simulation harness
│   │   └── ui/                              # Menu-driven console UI
│   └── test/java/com/wallet/
│       └── WalletSystemTest.java            # Automated test & concurrency verification
├── public/                                  # Vercel Frontend UI & Web Console Emulator
│   ├── index.html
│   ├── style.css
│   └── app.js
├── api/
│   └── wallet.js                            # Vercel Serverless Function API
├── vercel.json                              # Vercel deployment configuration
├── server.js                                # Local zero-dependency web test server
└── package.json                             # Node.js descriptor for Vercel
```

---

## 🚀 Running the Java System Locally

### Option 1: Run Pre-compiled Executable JAR
```bash
java -jar digital-wallet.jar
```

### Option 2: Compile and Run via `javac` / `java`
```bash
# Compile all Java sources
javac -d bin src/main/java/com/wallet/**/*.java src/main/java/com/wallet/*.java

# Run CLI Menu Application
java -cp bin com.wallet.Main

# Run Automated Verification & Concurrency Test Suite
java -cp bin com.wallet.WalletSystemTest
```

### Option 3: Run via Maven
```bash
mvn clean compile exec:java -Dexec.mainClass="com.wallet.Main"
```

---

## 🌐 Hosting on Vercel

Vercel is designed for serverless web applications. This repository includes complete Vercel configuration files (`vercel.json`, `package.json`, `api/wallet.js`, and `public/index.html`).

### Step-by-Step Deployment:

#### Method A: Deploy via GitHub (Recommended)
1. Initialize git and push to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial commit - Multi-User Digital Wallet"
   git branch -M main
   git remote add origin https://github.com/<YOUR_USERNAME>/<YOUR_REPO>.git
   git push -u origin main
   ```
2. Go to [vercel.com](https://vercel.com) and log in.
3. Click **"Add New..."** &rarr; **"Project"**.
4. Select your GitHub repository.
5. Leave all build settings as default (Framework Preset: **Other**).
6. Click **"Deploy"**. Vercel will build and deploy the application in under 30 seconds!

#### Method B: Deploy via Vercel CLI
```bash
# Install Vercel CLI (if not already installed)
npm install -g vercel

# Deploy directly from workspace
vercel
```

#### Test Web UI Locally Before Deploying:
```bash
node server.js
# Open http://localhost:3000 in your browser
```

---

## 🔒 Concurrency & Deadlock Prevention Details

When multiple threads execute simultaneous transfers between the same wallets:
- **Thread 1**: Transfers \$50 from Account `ACC101` to `ACC102`
- **Thread 2**: Transfers \$75 from Account `ACC102` to `ACC101`

Naive locking causes Thread 1 to hold `ACC101` while waiting for `ACC102`, and Thread 2 to hold `ACC102` while waiting for `ACC101` &mdash; resulting in **Deadlock**.

### Solution: Global Partial Lock Ordering
```java
UserAccount firstLock = sender.getAccountId().compareTo(recipient.getAccountId()) < 0 
    ? sender : recipient;
UserAccount secondLock = (firstLock == sender) ? recipient : sender;

firstLock.getLock().lock();
try {
    secondLock.getLock().lock();
    try {
        sender.sendTransfer(amount, recipient.getAccountId(), description);
        recipient.receiveTransfer(amount, sender.getAccountId(), description);
    } finally {
        secondLock.getLock().unlock();
    }
} finally {
    firstLock.getLock().unlock();
}
```
Because both threads acquire the locks in identical alphabetical order, **circular wait is impossible**.
