package com.wallet.policy;

import com.wallet.model.TransactionType;
import com.wallet.model.UserCategory;

/**
 * Strategy interface for calculating cashbacks dynamically.
 */
public interface CashbackPolicy {
    double evaluateCashback(UserCategory category, double amount, TransactionType type);
}
