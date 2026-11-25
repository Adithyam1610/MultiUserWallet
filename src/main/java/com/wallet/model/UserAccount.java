package com.wallet.model;

import java.util.List;
import java.util.concurrent.locks.ReentrantLock;

/**
 * Interface defining wallet operations and contract.
 * Demonstrates Abstraction in OOP.
 */
public interface UserAccount {
    String getAccountId();
    String getUserName();
    UserCategory getCategory();
    void upgradeCategory(UserCategory newCategory);

    double getBalance();
    double getCashbackBalance();
    double getDailySpent();

    double getPerTransactionLimit();
    double getDailyLimit();
    double getOverdraftLimit();
    double getTransferFeeRate();
    List<String> getPrivileges();

    void deposit(double amount, String description);
    void withdraw(double amount, String description);
    void sendTransfer(double amount, String recipientId, String description);
    void receiveTransfer(double amount, String senderId, String description);
    void creditCashback(double cashbackAmount, String referenceTxId);

    List<Transaction> getTransactionHistory();
    void resetDailyUsageIfNewDay();

    ReentrantLock getLock();
}
