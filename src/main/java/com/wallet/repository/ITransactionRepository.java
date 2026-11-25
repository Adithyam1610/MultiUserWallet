package com.wallet.repository;

import com.wallet.model.Transaction;
import com.wallet.model.TransactionType;

import java.util.List;

/**
 * Interface defining ledger queries and transaction history storage.
 */
public interface ITransactionRepository {
    void record(Transaction transaction);
    List<Transaction> findByAccountId(String accountId);
    List<Transaction> findByAccountIdAndType(String accountId, TransactionType type);
    List<Transaction> findAll();
    int count();
}
