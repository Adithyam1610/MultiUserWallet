package com.wallet.exception;

public class TransactionLimitExceededException extends WalletException {
    public TransactionLimitExceededException(String message) {
        super(message);
    }
}
