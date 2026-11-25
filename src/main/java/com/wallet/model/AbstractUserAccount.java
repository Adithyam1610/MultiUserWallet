package com.wallet.model;

import com.wallet.exception.DailyLimitExceededException;
import com.wallet.exception.InsufficientFundsException;
import com.wallet.exception.InvalidAmountException;
import com.wallet.exception.TransactionLimitExceededException;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.locks.ReentrantLock;

/**
 * Abstract class representing a user's wallet account.
 * Demonstrates Abstraction, Encapsulation, and Thread Synchronization.
 */
public abstract class AbstractUserAccount implements UserAccount {
    private final String accountId;
    private final String userName;
    protected UserCategory category;

    // Financial balances
    private double balance;
    private double cashbackBalance;
    private double dailySpent;
    private LocalDate lastTransactionDate;

    // Thread synchronization mechanism: ReentrantLock guarantees thread safety and fairness
    private final ReentrantLock lock = new ReentrantLock(true);

    // Thread-safe collection for transaction records
    private final List<Transaction> transactionHistory = new CopyOnWriteArrayList<>();

    public AbstractUserAccount(String accountId, String userName, UserCategory category, double initialDeposit) {
        if (accountId == null || accountId.trim().isEmpty()) {
            throw new IllegalArgumentException("Account ID cannot be null or empty.");
        }
        if (userName == null || userName.trim().isEmpty()) {
            throw new IllegalArgumentException("User name cannot be null or empty.");
        }
        if (initialDeposit < 0) {
            throw new InvalidAmountException("Initial deposit cannot be negative.");
        }

        this.accountId = accountId.trim();
        this.userName = userName.trim();
        this.category = category;
        this.balance = initialDeposit;
        this.cashbackBalance = 0.0;
        this.dailySpent = 0.0;
        this.lastTransactionDate = LocalDate.now();

        if (initialDeposit > 0) {
            Transaction initTx = new Transaction(
                    generateTxId(),
                    this.accountId,
                    TransactionType.DEPOSIT,
                    initialDeposit,
                    0.0,
                    0.0,
                    this.balance,
                    LocalDateTime.now(),
                    null,
                    "Initial account opening deposit",
                    TransactionStatus.SUCCESS
            );
            this.transactionHistory.add(initTx);
        }
    }

    @Override
    public String getAccountId() {
        return accountId;
    }

    @Override
    public String getUserName() {
        return userName;
    }

    @Override
    public UserCategory getCategory() {
        return category;
    }

    @Override
    public void upgradeCategory(UserCategory newCategory) {
        lock.lock();
        try {
            if (newCategory != null) {
                this.category = newCategory;
            }
        } finally {
            lock.unlock();
        }
    }

    @Override
    public double getBalance() {
        lock.lock();
        try {
            return balance;
        } finally {
            lock.unlock();
        }
    }

    @Override
    public double getCashbackBalance() {
        lock.lock();
        try {
            return cashbackBalance;
        } finally {
            lock.unlock();
        }
    }

    @Override
    public double getDailySpent() {
        lock.lock();
        try {
            resetDailyUsageIfNewDay();
            return dailySpent;
        } finally {
            lock.unlock();
        }
    }

    @Override
    public double getPerTransactionLimit() {
        return category.getPerTransactionLimit();
    }

    @Override
    public double getDailyLimit() {
        return category.getDailyLimit();
    }

    @Override
    public double getOverdraftLimit() {
        return category.getOverdraftLimit();
    }

    @Override
    public double getTransferFeeRate() {
        return category.getTransferFeeRate();
    }

    @Override
    public List<String> getPrivileges() {
        return category.getPrivileges();
    }

    @Override
    public ReentrantLock getLock() {
        return lock;
    }

    @Override
    public List<Transaction> getTransactionHistory() {
        return Collections.unmodifiableList(transactionHistory);
    }

    @Override
    public void resetDailyUsageIfNewDay() {
        LocalDate today = LocalDate.now();
        if (!today.equals(lastTransactionDate)) {
            dailySpent = 0.0;
            lastTransactionDate = today;
        }
    }

    /**
     * Polymorphic hook to calculate category-specific cashback.
     */
    public abstract double calculateCashback(double amount, TransactionType type);

    /**
     * Polymorphic hook to calculate category-specific transaction fee.
     */
    public abstract double calculateFee(double amount, TransactionType type);

    @Override
    public void deposit(double amount, String description) {
        if (amount <= 0) {
            throw new InvalidAmountException("Deposit amount must be strictly greater than 0.");
        }

        lock.lock();
        try {
            resetDailyUsageIfNewDay();
            this.balance += amount;

            Transaction tx = new Transaction(
                    generateTxId(),
                    accountId,
                    TransactionType.DEPOSIT,
                    amount,
                    0.0,
                    0.0,
                    this.balance,
                    LocalDateTime.now(),
                    null,
                    description != null ? description : "Funds deposit",
                    TransactionStatus.SUCCESS
            );
            transactionHistory.add(tx);
        } finally {
            lock.unlock();
        }
    }

    @Override
    public void withdraw(double amount, String description) {
        if (amount <= 0) {
            throw new InvalidAmountException("Withdrawal amount must be strictly greater than 0.");
        }

        lock.lock();
        try {
            resetDailyUsageIfNewDay();
            validateOutflow(amount);

            double fee = calculateFee(amount, TransactionType.WITHDRAWAL);
            double totalRequired = amount + fee;

            if (this.balance + getOverdraftLimit() < totalRequired) {
                throw new InsufficientFundsException(this.balance + getOverdraftLimit(), totalRequired);
            }

            this.balance -= totalRequired;
            this.dailySpent += amount;

            Transaction tx = new Transaction(
                    generateTxId(),
                    accountId,
                    TransactionType.WITHDRAWAL,
                    amount,
                    fee,
                    0.0,
                    this.balance,
                    LocalDateTime.now(),
                    null,
                    description != null ? description : "Cash withdrawal",
                    TransactionStatus.SUCCESS
            );
            transactionHistory.add(tx);
        } finally {
            lock.unlock();
        }
    }

    @Override
    public void sendTransfer(double amount, String recipientId, String description) {
        if (amount <= 0) {
            throw new InvalidAmountException("Transfer amount must be strictly greater than 0.");
        }

        // Caller handles lock order for transfer across two accounts
        resetDailyUsageIfNewDay();
        validateOutflow(amount);

        double fee = calculateFee(amount, TransactionType.TRANSFER_OUT);
        double totalDeduction = amount + fee;

        if (this.balance + getOverdraftLimit() < totalDeduction) {
            throw new InsufficientFundsException(this.balance + getOverdraftLimit(), totalDeduction);
        }

        this.balance -= totalDeduction;
        this.dailySpent += amount;

        // Earn cashback for eligible spending/transfers
        double cashbackEarned = calculateCashback(amount, TransactionType.TRANSFER_OUT);
        if (cashbackEarned > 0) {
            this.cashbackBalance += cashbackEarned;
        }

        Transaction tx = new Transaction(
                generateTxId(),
                accountId,
                TransactionType.TRANSFER_OUT,
                amount,
                fee,
                cashbackEarned,
                this.balance,
                LocalDateTime.now(),
                recipientId,
                description != null ? description : ("Transfer to " + recipientId),
                TransactionStatus.SUCCESS
        );
        transactionHistory.add(tx);
    }

    @Override
    public void receiveTransfer(double amount, String senderId, String description) {
        if (amount <= 0) {
            throw new InvalidAmountException("Received amount must be greater than 0.");
        }

        this.balance += amount;

        Transaction tx = new Transaction(
                generateTxId(),
                accountId,
                TransactionType.TRANSFER_IN,
                amount,
                0.0,
                0.0,
                this.balance,
                LocalDateTime.now(),
                senderId,
                description != null ? description : ("Transfer from " + senderId),
                TransactionStatus.SUCCESS
        );
        transactionHistory.add(tx);
    }

    @Override
    public void creditCashback(double cashbackAmount, String referenceTxId) {
        if (cashbackAmount <= 0) return;

        lock.lock();
        try {
            this.cashbackBalance += cashbackAmount;
            this.balance += cashbackAmount; // Automatically credited to main balance

            Transaction tx = new Transaction(
                    generateTxId(),
                    accountId,
                    TransactionType.CASHBACK,
                    cashbackAmount,
                    0.0,
                    0.0,
                    this.balance,
                    LocalDateTime.now(),
                    referenceTxId,
                    "Cashback reward auto-credited",
                    TransactionStatus.SUCCESS
            );
            transactionHistory.add(tx);
        } finally {
            lock.unlock();
        }
    }

    private void validateOutflow(double amount) {
        if (amount > getPerTransactionLimit()) {
            throw new TransactionLimitExceededException(
                    String.format("Amount $%.2f exceeds %s per-transaction limit of $%.2f",
                            amount, category.getDisplayName(), getPerTransactionLimit())
            );
        }

        if (dailySpent + amount > getDailyLimit()) {
            throw new DailyLimitExceededException(
                    String.format("Transaction of $%.2f would exceed daily spending limit of $%.2f (Current daily spent: $%.2f)",
                            amount, getDailyLimit(), dailySpent)
            );
        }
    }

    protected String generateTxId() {
        return "TX-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }
}
