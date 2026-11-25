package com.wallet.model;

/**
 * Gold User Account implementation.
 * Has high cashback (3.0%), low fees (0.5%), and $500 overdraft.
 */
public class GoldUserAccount extends AbstractUserAccount {

    public GoldUserAccount(String accountId, String userName, double initialDeposit) {
        super(accountId, userName, UserCategory.GOLD, initialDeposit);
    }

    @Override
    public double calculateCashback(double amount, TransactionType type) {
        // Gold earns cashback on both transfers and withdrawals
        if (type == TransactionType.TRANSFER_OUT || type == TransactionType.WITHDRAWAL) {
            return amount * category.getCashbackRate();
        }
        return 0.0;
    }

    @Override
    public double calculateFee(double amount, TransactionType type) {
        if (type == TransactionType.TRANSFER_OUT) {
            return amount * category.getTransferFeeRate();
        }
        // Free withdrawals for Gold members!
        return 0.0;
    }
}
