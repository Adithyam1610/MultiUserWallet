package com.wallet.service;

import com.wallet.model.Transaction;
import com.wallet.model.UserAccount;
import com.wallet.model.UserCategory;

import java.util.Collection;
import java.util.List;

/**
 * Service contract for wallet business operations.
 */
public interface IWalletService {
    UserAccount registerUser(String accountId, String userName, UserCategory category, double initialDeposit);
    void deposit(String accountId, double amount, String description);
    void withdraw(String accountId, double amount, String description);
    void transfer(String senderId, String recipientId, double amount, String description);
    void upgradeAccountCategory(String accountId, UserCategory newCategory);
    UserAccount getAccount(String accountId);
    Collection<UserAccount> getAllAccounts();
    List<Transaction> getTransactionHistory(String accountId);
    double getTotalSystemBalance();
}
