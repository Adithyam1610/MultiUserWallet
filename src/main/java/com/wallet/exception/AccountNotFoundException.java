package com.wallet.exception;

public class AccountNotFoundException extends WalletException {
    public AccountNotFoundException(String accountId) {
        super(String.format("Wallet account '%s' was not found in the system.", accountId));
    }
}
