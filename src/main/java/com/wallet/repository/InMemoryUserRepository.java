package com.wallet.repository;

import com.wallet.model.UserAccount;

import java.util.Collection;
import java.util.Collections;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Thread-safe in-memory repository for User Accounts using Java Collections (ConcurrentHashMap).
 */
public class InMemoryUserRepository implements IUserRepository {
    private final ConcurrentHashMap<String, UserAccount> userStorage = new ConcurrentHashMap<>();

    @Override
    public void save(UserAccount account) {
        if (account == null) {
            throw new IllegalArgumentException("Account cannot be null.");
        }
        userStorage.put(account.getAccountId(), account);
    }

    @Override
    public Optional<UserAccount> findById(String accountId) {
        if (accountId == null) return Optional.empty();
        return Optional.ofNullable(userStorage.get(accountId.trim()));
    }

    @Override
    public boolean existsById(String accountId) {
        if (accountId == null) return false;
        return userStorage.containsKey(accountId.trim());
    }

    @Override
    public Collection<UserAccount> findAll() {
        return Collections.unmodifiableCollection(userStorage.values());
    }

    @Override
    public int count() {
        return userStorage.size();
    }
}
