package com.wallet.model;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

/**
 * Immutable transaction record representing an atomic financial movement.
 */
public final class Transaction {
    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    private final String transactionId;
    private final String accountId;
    private final TransactionType type;
    private final double amount;
    private final double fee;
    private final double cashbackEarned;
    private final double balanceAfter;
    private final LocalDateTime timestamp;
    private final String counterpartyId;
    private final String description;
    private final TransactionStatus status;

    public Transaction(String transactionId, String accountId, TransactionType type,
                       double amount, double fee, double cashbackEarned,
                       double balanceAfter, LocalDateTime timestamp,
                       String counterpartyId, String description,
                       TransactionStatus status) {
        this.transactionId = transactionId;
        this.accountId = accountId;
        this.type = type;
        this.amount = amount;
        this.fee = fee;
        this.cashbackEarned = cashbackEarned;
        this.balanceAfter = balanceAfter;
        this.timestamp = timestamp;
        this.counterpartyId = counterpartyId;
        this.description = description;
        this.status = status;
    }

    public String getTransactionId() {
        return transactionId;
    }

    public String getAccountId() {
        return accountId;
    }

    public TransactionType getType() {
        return type;
    }

    public double getAmount() {
        return amount;
    }

    public double getFee() {
        return fee;
    }

    public double getCashbackEarned() {
        return cashbackEarned;
    }

    public double getBalanceAfter() {
        return balanceAfter;
    }

    public LocalDateTime getTimestamp() {
        return timestamp;
    }

    public String getFormattedTimestamp() {
        return timestamp.format(FORMATTER);
    }

    public String getCounterpartyId() {
        return counterpartyId;
    }

    public String getDescription() {
        return description;
    }

    public TransactionStatus getStatus() {
        return status;
    }

    @Override
    public String toString() {
        return String.format("[%s] ID: %s | Type: %-12s | Amount: $%9.2f | Fee: $%6.2f | Cashback: $%6.2f | Balance: $%10.2f | Note: %s",
                getFormattedTimestamp(), transactionId, type.getLabel(), amount, fee, cashbackEarned, balanceAfter, description);
    }
}
