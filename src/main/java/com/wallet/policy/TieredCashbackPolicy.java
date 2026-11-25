package com.wallet.policy;

import com.wallet.model.TransactionType;
import com.wallet.model.UserCategory;

public class TieredCashbackPolicy implements CashbackPolicy {
    @Override
    public double evaluateCashback(UserCategory category, double amount, TransactionType type) {
        if (category == null || amount <= 0) {
            return 0.0;
        }

        switch (category) {
            case PLATINUM:
                if (type == TransactionType.TRANSFER_OUT || type == TransactionType.WITHDRAWAL) {
                    return amount * 0.050; // 5%
                }
                break;
            case GOLD:
                if (type == TransactionType.TRANSFER_OUT || type == TransactionType.WITHDRAWAL) {
                    return amount * 0.030; // 3%
                }
                break;
            case SILVER:
                if (type == TransactionType.TRANSFER_OUT) {
                    return amount * 0.015; // 1.5%
                }
                break;
            case STANDARD:
                if (type == TransactionType.TRANSFER_OUT) {
                    return amount * 0.005; // 0.5%
                }
                break;
        }
        return 0.0;
    }
}
