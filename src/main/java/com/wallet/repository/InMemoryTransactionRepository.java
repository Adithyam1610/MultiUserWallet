package com.wallet.repository;

import com.wallet.model.Transaction;
import com.wallet.model.TransactionType;

import java.util.Collections;
import java.util.List;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.stream.Collectors;

/**
 * Thread-safe transaction repository using Java Collections.
 */
public class InMemoryTransactionRepository implements ITransactionRepository {
    private final List<Transaction> globalLedger = new CopyOnWriteArrayList<>();
    private final ConcurrentHashMap<String, List<Transaction>> accountIndex = new ConcurrentHashMap<>();

    @Override
    public void record(Transaction transaction) {
        if (transaction == null) return;

        globalLedger.add(transaction);
        accountIndex.computeIfAbsent(transaction.getAccountId(), k -> new CopyOnWriteArrayList<>())
                .add(transaction);
    }

    @Override
    public List<Transaction> findByAccountId(String accountId) {
        if (accountId == null) return Collections.emptyList();
        List<Transaction> list = accountIndex.get(accountId.trim());
        if (list == null) return Collections.emptyList();
        return Collections.unmodifiableList(list);
    }

    @Override
    public List<Transaction> findByAccountIdAndType(String accountId, TransactionType type) {
        return findByAccountId(accountId).stream()
                .filter(tx -> tx.getType() == type)
                .collect(Collectors.toList());
    }

    @Override
    public List<Transaction> findAll() {
        return Collections.unmodifiableList(globalLedger);
    }

    @Override
    public int count() {
        return globalLedger.size();
    }
}
