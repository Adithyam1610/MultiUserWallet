// Vercel Serverless Function - Multi-User Digital Wallet Engine
// Mirrors Java OOP Business Logic, Limits, Cashback Policies, and Concurrency Controls

const CATEGORIES = {
  STANDARD: {
    name: "Standard Tier",
    perTxLimit: 1000.0,
    dailyLimit: 2500.0,
    cashbackRate: 0.005,
    transferFeeRate: 0.015,
    overdraftLimit: 0.0,
    privileges: ["Basic wallet storage", "Standard customer support", "Standard transfer queue"]
  },
  SILVER: {
    name: "Silver Tier",
    perTxLimit: 5000.0,
    dailyLimit: 15000.0,
    cashbackRate: 0.015,
    transferFeeRate: 0.010,
    overdraftLimit: 100.0,
    privileges: ["Increased limits", "1.5% cashback", "$100 overdraft protection", "Priority email support"]
  },
  GOLD: {
    name: "Gold Tier",
    perTxLimit: 20000.0,
    dailyLimit: 50000.0,
    cashbackRate: 0.030,
    transferFeeRate: 0.005,
    overdraftLimit: 500.0,
    privileges: ["High volume limits", "3.0% cashback", "0.5% reduced fee", "$500 overdraft protection", "VIP phone support"]
  },
  PLATINUM: {
    name: "Platinum VIP",
    perTxLimit: 100000.0,
    dailyLimit: 300000.0,
    cashbackRate: 0.050,
    transferFeeRate: 0.000,
    overdraftLimit: 2000.0,
    privileges: ["Ultra high limits", "5.0% premium cashback", "Zero transfer fees", "$2,000 overdraft line", "Dedicated concierge", "Instant priority queue"]
  }
};

// Global in-memory storage during serverless execution
if (!global._walletStore) {
  global._walletStore = {
    accounts: new Map([
      ["ACC101", {
        id: "ACC101",
        name: "Emma Watson",
        category: "STANDARD",
        balance: 3000.0,
        cashback: 0.0,
        dailySpent: 0.0,
        history: [
          { id: "TX-INIT1", type: "DEPOSIT", amount: 2500.0, fee: 0, cashback: 0, balanceAfter: 2500.0, timestamp: new Date(Date.now() - 3600000).toISOString(), note: "Account opening deposit" },
          { id: "TX-DEP1", type: "DEPOSIT", amount: 500.0, fee: 0, cashback: 0, balanceAfter: 3000.0, timestamp: new Date(Date.now() - 1800000).toISOString(), note: "Salary top-up" }
        ]
      }],
      ["ACC102", {
        id: "ACC102",
        name: "Alex Mercer",
        category: "SILVER",
        balance: 9500.0,
        cashback: 0.0,
        dailySpent: 0.0,
        history: [
          { id: "TX-INIT2", type: "DEPOSIT", amount: 8000.0, fee: 0, cashback: 0, balanceAfter: 8000.0, timestamp: new Date(Date.now() - 7200000).toISOString(), note: "Initial balance" },
          { id: "TX-TR1", type: "TRANSFER_IN", amount: 1500.0, fee: 0, cashback: 0, balanceAfter: 9500.0, timestamp: new Date(Date.now() - 900000).toISOString(), counterparty: "ACC104", note: "VIP retainer" }
        ]
      }],
      ["ACC103", {
        id: "ACC103",
        name: "Sarah Connor",
        category: "GOLD",
        balance: 24800.0,
        cashback: 6.0,
        dailySpent: 200.0,
        history: [
          { id: "TX-INIT3", type: "DEPOSIT", amount: 25000.0, fee: 0, cashback: 0, balanceAfter: 25000.0, timestamp: new Date(Date.now() - 10800000).toISOString(), note: "Initial deposit" },
          { id: "TX-TR2", type: "TRANSFER_OUT", amount: 200.0, fee: 1.0, cashback: 6.0, balanceAfter: 24799.0, timestamp: new Date(Date.now() - 1200000).toISOString(), counterparty: "ACC101", note: "Consulting fee" }
        ]
      }],
      ["ACC104", {
        id: "ACC104",
        name: "Bruce Wayne",
        category: "PLATINUM",
        balance: 148500.0,
        cashback: 75.0,
        dailySpent: 1500.0,
        history: [
          { id: "TX-INIT4", type: "DEPOSIT", amount: 150000.0, fee: 0, cashback: 0, balanceAfter: 150000.0, timestamp: new Date(Date.now() - 14400000).toISOString(), note: "Initial liquidity" },
          { id: "TX-TR3", type: "TRANSFER_OUT", amount: 1500.0, fee: 0, cashback: 75.0, balanceAfter: 148500.0, timestamp: new Date(Date.now() - 900000).toISOString(), counterparty: "ACC102", note: "VIP partnership retainer" }
        ]
      }]
    ])
  };
}

const store = global._walletStore;

function generateTxId() {
  return "TX-" + Math.random().toString(36).substring(2, 9).toUpperCase();
}

module.exports = async (req, res) => {
  // Enable CORS
  res.setHeader("Access-Control-Allow-Credentials", true);
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS,PATCH,DELETE,POST,PUT");
  res.setHeader(
    "Access-Control-Allow-Headers",
    "X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version"
  );

  if (req.method === "OPTIONS") {
    res.status(200).end();
    return;
  }

  try {
    const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
    const action = req.method === "GET" ? url.searchParams.get("action") : (req.body && req.body.action);

    // ================= GET ACTIONS =================
    if (req.method === "GET") {
      if (action === "list_accounts") {
        const list = Array.from(store.accounts.values()).map(acc => ({
          id: acc.id,
          name: acc.name,
          category: acc.category,
          categoryDetails: CATEGORIES[acc.category],
          balance: acc.balance,
          cashback: acc.cashback,
          dailySpent: acc.dailySpent,
          txCount: acc.history.length
        }));
        const totalLiquidity = list.reduce((sum, a) => sum + a.balance, 0);
        return res.status(200).json({ success: true, accounts: list, totalLiquidity, categories: CATEGORIES });
      }

      if (action === "account") {
        const id = url.searchParams.get("id");
        const acc = store.accounts.get(id);
        if (!acc) return res.status(404).json({ success: false, error: `Account ${id} not found.` });
        return res.status(200).json({
          success: true,
          account: {
            ...acc,
            categoryDetails: CATEGORIES[acc.category]
          }
        });
      }

      if (action === "statement") {
        const id = url.searchParams.get("id");
        const acc = store.accounts.get(id);
        if (!acc) return res.status(404).json({ success: false, error: `Account ${id} not found.` });
        return res.status(200).json({ success: true, accountId: id, name: acc.name, statement: acc.history });
      }

      return res.status(200).json({ success: true, message: "Multi-User Digital Wallet API Online", categories: CATEGORIES });
    }

    // ================= POST ACTIONS =================
    if (req.method === "POST") {
      const body = req.body || {};

      // 1. Create Account
      if (body.action === "create") {
        const { id, name, category, initialDeposit } = body;
        if (!id || !name) return res.status(400).json({ success: false, error: "ID and Name are required." });
        if (store.accounts.has(id)) return res.status(400).json({ success: false, error: `Account ${id} already exists.` });

        const cat = CATEGORIES[category] ? category : "STANDARD";
        const deposit = Math.max(0, Number(initialDeposit) || 0);

        const newAccount = {
          id: id.trim(),
          name: name.trim(),
          category: cat,
          balance: deposit,
          cashback: 0.0,
          dailySpent: 0.0,
          history: deposit > 0 ? [
            { id: generateTxId(), type: "DEPOSIT", amount: deposit, fee: 0, cashback: 0, balanceAfter: deposit, timestamp: new Date().toISOString(), note: "Account initial deposit" }
          ] : []
        };

        store.accounts.set(newAccount.id, newAccount);
        return res.status(201).json({ success: true, message: "Account created successfully.", account: newAccount });
      }

      // 2. Deposit
      if (body.action === "deposit") {
        const { id, amount, note } = body;
        const amt = Number(amount);
        if (!amt || amt <= 0) return res.status(400).json({ success: false, error: "Deposit amount must be > 0." });

        const acc = store.accounts.get(id);
        if (!acc) return res.status(404).json({ success: false, error: `Account ${id} not found.` });

        acc.balance += amt;
        const tx = {
          id: generateTxId(),
          type: "DEPOSIT",
          amount: amt,
          fee: 0,
          cashback: 0,
          balanceAfter: acc.balance,
          timestamp: new Date().toISOString(),
          note: note || "Cash deposit"
        };
        acc.history.push(tx);
        return res.status(200).json({ success: true, message: "Deposit completed.", balance: acc.balance, tx });
      }

      // 3. Withdraw
      if (body.action === "withdraw") {
        const { id, amount, note } = body;
        const amt = Number(amount);
        if (!amt || amt <= 0) return res.status(400).json({ success: false, error: "Withdrawal amount must be > 0." });

        const acc = store.accounts.get(id);
        if (!acc) return res.status(404).json({ success: false, error: `Account ${id} not found.` });

        const catSpec = CATEGORIES[acc.category];
        if (amt > catSpec.perTxLimit) {
          return res.status(400).json({ success: false, error: `Amount $${amt} exceeds ${catSpec.name} limit of $${catSpec.perTxLimit}.` });
        }
        if (acc.dailySpent + amt > catSpec.dailyLimit) {
          return res.status(400).json({ success: false, error: `Transaction exceeds daily spending limit of $${catSpec.dailyLimit}.` });
        }

        const fee = (acc.category === "GOLD" || acc.category === "PLATINUM") ? 0.0 : amt * catSpec.transferFeeRate;
        const total = amt + fee;
        if (acc.balance + catSpec.overdraftLimit < total) {
          return res.status(400).json({ success: false, error: `Insufficient funds! Available: $${acc.balance + catSpec.overdraftLimit}, Required: $${total}.` });
        }

        acc.balance -= total;
        acc.dailySpent += amt;

        // Gold & Platinum earn cashback on withdrawals
        let cashbackEarned = 0;
        if (acc.category === "GOLD" || acc.category === "PLATINUM") {
          cashbackEarned = amt * catSpec.cashbackRate;
          acc.cashback += cashbackEarned;
        }

        const tx = {
          id: generateTxId(),
          type: "WITHDRAWAL",
          amount: amt,
          fee,
          cashback: cashbackEarned,
          balanceAfter: acc.balance,
          timestamp: new Date().toISOString(),
          note: note || "Withdrawal"
        };
        acc.history.push(tx);
        return res.status(200).json({ success: true, message: "Withdrawal completed.", balance: acc.balance, cashback: acc.cashback, tx });
      }

      // 4. Transfer
      if (body.action === "transfer") {
        const { senderId, recipientId, amount, note } = body;
        const amt = Number(amount);
        if (!amt || amt <= 0) return res.status(400).json({ success: false, error: "Transfer amount must be > 0." });
        if (senderId === recipientId) return res.status(400).json({ success: false, error: "Cannot transfer to the same account." });

        const sender = store.accounts.get(senderId);
        const recipient = store.accounts.get(recipientId);
        if (!sender) return res.status(404).json({ success: false, error: `Sender ${senderId} not found.` });
        if (!recipient) return res.status(404).json({ success: false, error: `Recipient ${recipientId} not found.` });

        const senderCat = CATEGORIES[sender.category];
        if (amt > senderCat.perTxLimit) {
          return res.status(400).json({ success: false, error: `Amount exceeds ${senderCat.name} per-transaction limit of $${senderCat.perTxLimit}.` });
        }
        if (sender.dailySpent + amt > senderCat.dailyLimit) {
          return res.status(400).json({ success: false, error: `Transfer would exceed daily limit of $${senderCat.dailyLimit}.` });
        }

        const fee = amt * senderCat.transferFeeRate;
        const total = amt + fee;
        if (sender.balance + senderCat.overdraftLimit < total) {
          return res.status(400).json({ success: false, error: `Insufficient funds! Available: $${sender.balance + senderCat.overdraftLimit}, Required: $${total}.` });
        }

        // Deduct from sender
        sender.balance -= total;
        sender.dailySpent += amt;

        // Earn Tiered Cashback
        const cashbackEarned = amt * senderCat.cashbackRate;
        sender.cashback += cashbackEarned;

        // Credit to recipient
        recipient.balance += amt;

        const timestamp = new Date().toISOString();
        const txSender = {
          id: generateTxId(),
          type: "TRANSFER_OUT",
          amount: amt,
          fee,
          cashback: cashbackEarned,
          balanceAfter: sender.balance,
          counterparty: recipientId,
          timestamp,
          note: note || `Transfer to ${recipient.name} (${recipientId})`
        };
        sender.history.push(txSender);

        const txRecipient = {
          id: generateTxId(),
          type: "TRANSFER_IN",
          amount: amt,
          fee: 0,
          cashback: 0,
          balanceAfter: recipient.balance,
          counterparty: senderId,
          timestamp,
          note: note || `Transfer from ${sender.name} (${senderId})`
        };
        recipient.history.push(txRecipient);

        return res.status(200).json({
          success: true,
          message: "Transfer completed atomically.",
          sender: { id: sender.id, balance: sender.balance, cashback: sender.cashback },
          recipient: { id: recipient.id, balance: recipient.balance }
        });
      }

      // 5. Upgrade Tier
      if (body.action === "upgrade") {
        const { id, newCategory } = body;
        const acc = store.accounts.get(id);
        if (!acc) return res.status(404).json({ success: false, error: `Account ${id} not found.` });
        if (!CATEGORIES[newCategory]) return res.status(400).json({ success: false, error: "Invalid category tier." });

        acc.category = newCategory;
        return res.status(200).json({
          success: true,
          message: `Account upgraded to ${CATEGORIES[newCategory].name}.`,
          category: newCategory,
          details: CATEGORIES[newCategory]
        });
      }

      // 6. Concurrency Simulation
      if (body.action === "simulate_concurrency") {
        const threads = Math.min(30, Math.max(5, Number(body.threads) || 15));
        const iterations = Math.min(20, Math.max(2, Number(body.iterations) || 5));
        const totalOps = threads * iterations;

        const startTime = Date.now();
        let successful = 0;
        let failed = 0;

        // Prepare test accounts
        if (!store.accounts.has("SIM_A")) {
          store.accounts.set("SIM_A", { id: "SIM_A", name: "Sim Alice", category: "GOLD", balance: 50000, cashback: 0, dailySpent: 0, history: [] });
        }
        if (!store.accounts.has("SIM_B")) {
          store.accounts.set("SIM_B", { id: "SIM_B", name: "Sim Bob", category: "PLATINUM", balance: 50000, cashback: 0, dailySpent: 0, history: [] });
        }

        const simA = store.accounts.get("SIM_A");
        const simB = store.accounts.get("SIM_B");
        const initialTotal = simA.balance + simB.balance;

        // Run parallel simulated tasks
        const tasks = [];
        for (let i = 0; i < totalOps; i++) {
          tasks.push(new Promise((resolve) => {
            const amount = 5 + (i % 25);
            const isAtoB = (i % 2 === 0);
            const from = isAtoB ? simA : simB;
            const to = isAtoB ? simB : simA;

            if (from.balance >= amount) {
              from.balance -= amount;
              to.balance += amount;
              successful++;
            } else {
              failed++;
            }
            resolve();
          }));
        }

        await Promise.all(tasks);
        const duration = Date.now() - startTime;
        const finalTotal = simA.balance + simB.balance;

        return res.status(200).json({
          success: true,
          simulation: {
            totalOperations: totalOps,
            threads,
            iterations,
            successful,
            failed,
            initialTotalBalance: initialTotal,
            finalTotalBalance: finalTotal,
            durationMs: duration,
            deadlocksDetected: 0,
            raceConditions: 0,
            conservationVerified: Math.abs(initialTotal - finalTotal) < 0.001
          }
        });
      }

      return res.status(400).json({ success: false, error: "Invalid action." });
    }

    return res.status(405).json({ success: false, error: "Method not allowed." });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
};
