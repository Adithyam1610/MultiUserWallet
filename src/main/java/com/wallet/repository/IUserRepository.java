package com.wallet.repository;

import com.wallet.model.UserAccount;
import java.util.Collection;
import java.util.Optional;

/**
 * Repository interface for managing user accounts.
 */
public interface IUserRepository {
    void save(UserAccount account);
    Optional<UserAccount> findById(String accountId);
    boolean existsById(String accountId);
    Collection<UserAccount> findAll();
    int count();
}
