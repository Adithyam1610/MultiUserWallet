package com.wallet.service;

import com.wallet.exception.AccountNotFoundException;
import com.wallet.exception.InvalidAmountException;
import com.wallet.exception.SelfTransferException;
import com.wallet.exception.WalletException;
import com.wallet.model.*;
import com.wallet.repository.ITransactionRepository;
import com.wallet.repository.IUserRepository;

import java.util.Collection;
import java.util.List;
import java.util.Objects;
import java.util.concurrent.locks.ReentrantLock;

/**
 * Core business service orchestrating multi-user wallet transactions.
 * Implements deterministic deadlock-free locking and thread-safe operations.
 */
public class WalletService implements IWalletService {
    private final IUserRepository userRepository;
    private final ITransactionRepository transactionRepository;

    public WalletService(IUserRepository userRepository, ITransactionRepository transactionRepository) {
        this.userRepository = Objects.requireNonNull(userRepository, "UserRepository cannot be null");
        this.transactionRepository = Objects.requireNonNull(transactionRepository, "TransactionRepository cannot be null");
    }

    @Override
    public UserAccount registerUser(String accountId, String userName, UserCategory category, double initialDeposit) {
        if (accountId == null || accountId.trim().isEmpty()) {
            throw new IllegalArgumentException("Account ID cannot be blank.");
        }
        if (userRepository.existsById(accountId.trim())) {
            throw new WalletException(String.format("Account '%s' already exists.", accountId.trim()));
        }

        UserCategory finalCat = (category != null) ? category : UserCategory.STANDARD;
        UserAccount newAccount;

        // Factory instantiation based on UserCategory
        switch (finalCat) {
            case PLATINUM:
                newAccount = new PlatinumUserAccount(accountId, userName, initialDeposit);
                break;
            case GOLD:
                newAccount = new GoldUserAccount(accountId, userName, initialDeposit);
                break;
            case SILVER:
                newAccount = new SilverUserAccount(accountId, userName, initialDeposit);
                break;
            case STANDARD:
            default:
                newAccount = new StandardUserAccount(accountId, userName, initialDeposit);
                break;
        }

        userRepository.save(newAccount);

        // Record any initial deposit in transaction ledger
        for (Transaction tx : newAccount.getTransactionHistory()) {
            transactionRepository.record(tx);
        }

        return newAccount;
    }

    @Override
    public void deposit(String accountId, double amount, String description) {
        UserAccount account = getAccount(accountId);
        account.deposit(amount, description);

        // Record latest transaction to the repository
        List<Transaction> history = account.getTransactionHistory();
        if (!history.isEmpty()) {
            transactionRepository.record(history.get(history.size() - 1));
        }
    }

    @Override
    public void withdraw(String accountId, double amount, String description) {
        UserAccount account = getAccount(accountId);
        account.withdraw(amount, description);

        List<Transaction> history = account.getTransactionHistory();
        if (!history.isEmpty()) {
            transactionRepository.record(history.get(history.size() - 1));
        }
    }

    /**
     * Executes atomic, concurrent transfer between two wallets.
     * Uses deterministic lexicographical lock ordering to completely eliminate deadlocks.
     */
    @Override
    public void transfer(String senderId, String recipientId, double amount, String description) {
        if (senderId == null || recipientId == null) {
            throw new IllegalArgumentException("Sender and Recipient IDs must not be null.");
        }
        if (senderId.trim().equalsIgnoreCase(recipientId.trim())) {
            throw new SelfTransferException("Cannot transfer funds to the same wallet account.");
        }
        if (amount <= 0) {
            throw new InvalidAmountException("Transfer amount must be strictly greater than 0.");
        }

        UserAccount sender = getAccount(senderId);
        UserAccount recipient = getAccount(recipientId);

        // Deterministic Lock Ordering: prevents Circular Wait (Deadlock)
        // Regardless of which thread calls (A->B or B->A), locks are always obtained in the same order
        UserAccount firstLockAccount;
        UserAccount secondLockAccount;

        if (sender.getAccountId().compareTo(recipient.getAccountId()) < 0) {
            firstLockAccount = sender;
            secondLockAccount = recipient;
        } else {
            firstLockAccount = recipient;
            secondLockAccount = sender;
        }

        ReentrantLock firstLock = firstLockAccount.getLock();
        ReentrantLock secondLock = secondLockAccount.getLock();

        firstLock.lock();
        try {
            secondLock.lock();
            try {
                // Sender executes transfer out (validates limit, balance, overdraft, deducts, applies cashback)
                sender.sendTransfer(amount, recipient.getAccountId(), description);

                // Recipient receives the money
                recipient.receiveTransfer(amount, sender.getAccountId(), description);

                // Sync latest transactions to repository
                List<Transaction> senderHistory = sender.getTransactionHistory();
                if (!senderHistory.isEmpty()) {
                    transactionRepository.record(senderHistory.get(senderHistory.size() - 1));
                }

                List<Transaction> recipientHistory = recipient.getTransactionHistory();
                if (!recipientHistory.isEmpty()) {
                    transactionRepository.record(recipientHistory.get(recipientHistory.size() - 1));
                }

            } finally {
                secondLock.unlock();
            }
        } finally {
            firstLock.unlock();
        }
    }

    @Override
    public void upgradeAccountCategory(String accountId, UserCategory newCategory) {
        UserAccount account = getAccount(accountId);
        account.upgradeCategory(newCategory);
    }

    @Override
    public UserAccount getAccount(String accountId) {
        if (accountId == null) {
            throw new IllegalArgumentException("Account ID cannot be null.");
        }
        return userRepository.findById(accountId)
                .orElseThrow(() -> new AccountNotFoundException(accountId));
    }

    @Override
    public Collection<UserAccount> getAllAccounts() {
        return userRepository.findAll();
    }

    @Override
    public List<Transaction> getTransactionHistory(String accountId) {
        UserAccount account = getAccount(accountId);
        return account.getTransactionHistory();
    }

    @Override
    public double getTotalSystemBalance() {
        return userRepository.findAll().stream()
                .mapToDouble(UserAccount::getBalance)
                .sum();
    }
}
