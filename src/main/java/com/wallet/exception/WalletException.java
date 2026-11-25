package com.wallet.exception;

/**
 * Base unchecked exception for all wallet operations.
 */
public class WalletException extends RuntimeException {
    public WalletException(String message) {
        super(message);
    }

    public WalletException(String message, Throwable cause) {
        super(message, cause);
    }
}
