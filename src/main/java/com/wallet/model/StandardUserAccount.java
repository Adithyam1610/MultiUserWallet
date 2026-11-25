package com.wallet.model;

/**
 * Standard User Account implementation.
 * Demonstrates Inheritance and Polymorphism.
 */
public class StandardUserAccount extends AbstractUserAccount {

    public StandardUserAccount(String accountId, String userName, double initialDeposit) {
        super(accountId, userName, UserCategory.STANDARD, initialDeposit);
    }

    @Override
    public double calculateCashback(double amount, TransactionType type) {
        // Standard user gets 0.5% on outgoing transfers
        if (type == TransactionType.TRANSFER_OUT) {
            return amount * category.getCashbackRate();
        }
        return 0.0;
    }

    @Override
    public double calculateFee(double amount, TransactionType type) {
        // 1.5% fee on withdrawals & transfers
        if (type == TransactionType.WITHDRAWAL || type == TransactionType.TRANSFER_OUT) {
            return amount * category.getTransferFeeRate();
        }
        return 0.0;
    }
}
