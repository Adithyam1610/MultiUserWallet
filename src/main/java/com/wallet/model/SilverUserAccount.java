package com.wallet.model;

/**
 * Silver User Account implementation.
 * Has moderate cashback (1.5%) and reduced fees (1.0%).
 */
public class SilverUserAccount extends AbstractUserAccount {

    public SilverUserAccount(String accountId, String userName, double initialDeposit) {
        super(accountId, userName, UserCategory.SILVER, initialDeposit);
    }

    @Override
    public double calculateCashback(double amount, TransactionType type) {
        if (type == TransactionType.TRANSFER_OUT) {
            return amount * category.getCashbackRate();
        }
        return 0.0;
    }

    @Override
    public double calculateFee(double amount, TransactionType type) {
        if (type == TransactionType.WITHDRAWAL || type == TransactionType.TRANSFER_OUT) {
            return amount * category.getTransferFeeRate();
        }
        return 0.0;
    }
}
