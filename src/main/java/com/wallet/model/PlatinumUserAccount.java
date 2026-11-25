package com.wallet.model;

/**
 * Platinum User Account (VIP).
 * Maximum privileges: 5.0% cashback on all outflows, 0% fees, $2,000 overdraft.
 */
public class PlatinumUserAccount extends AbstractUserAccount {

    public PlatinumUserAccount(String accountId, String userName, double initialDeposit) {
        super(accountId, userName, UserCategory.PLATINUM, initialDeposit);
    }

    @Override
    public double calculateCashback(double amount, TransactionType type) {
        // Platinum earns highest 5% cashback on transfers and withdrawals
        if (type == TransactionType.TRANSFER_OUT || type == TransactionType.WITHDRAWAL) {
            return amount * category.getCashbackRate();
        }
        return 0.0;
    }

    @Override
    public double calculateFee(double amount, TransactionType type) {
        // Zero fees for VIP Platinum users!
        return 0.0;
    }
}
