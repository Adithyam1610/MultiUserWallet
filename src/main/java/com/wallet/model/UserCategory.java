package com.wallet.model;

import java.util.List;

/**
 * Enumeration representing user categories and their corresponding
 * tier privileges, limits, fees, and cashback rates.
 */
public enum UserCategory {
    STANDARD(
            "Standard Tier",
            1_000.0,    // per-transaction limit
            2_500.0,    // daily limit
            0.005,      // 0.5% cashback
            0.015,      // 1.5% transfer fee
            0.0,        // overdraft limit
            List.of("Basic wallet storage", "Standard customer support", "Standard transfer queue")
    ),
    SILVER(
            "Silver Tier",
            5_000.0,
            15_000.0,
            0.015,      // 1.5% cashback
            0.010,      // 1.0% transfer fee
            100.0,      // $100 overdraft buffer
            List.of("Increased limits", "1.5% cashback", "$100 overdraft protection", "Priority email support")
    ),
    GOLD(
            "Gold Tier",
            20_000.0,
            50_000.0,
            0.030,      // 3.0% cashback
            0.005,      // 0.5% transfer fee
            500.0,      // $500 overdraft buffer
            List.of("High volume limits", "3.0% cashback", "0.5% reduced fee", "$500 overdraft protection", "VIP phone support")
    ),
    PLATINUM(
            "Platinum VIP",
            100_000.0,
            300_000.0,
            0.050,      // 5.0% cashback
            0.000,      // ZERO transfer fees
            2_000.0,    // $2,000 overdraft buffer
            List.of("Ultra high limits", "5.0% premium cashback", "Zero transfer fees", "$2,000 overdraft line", "Dedicated concierge", "Instant priority queue")
    );

    private final String displayName;
    private final double perTransactionLimit;
    private final double dailyLimit;
    private final double cashbackRate;
    private final double transferFeeRate;
    private final double overdraftLimit;
    private final List<String> privileges;

    UserCategory(String displayName, double perTransactionLimit, double dailyLimit,
                 double cashbackRate, double transferFeeRate, double overdraftLimit,
                 List<String> privileges) {
        this.displayName = displayName;
        this.perTransactionLimit = perTransactionLimit;
        this.dailyLimit = dailyLimit;
        this.cashbackRate = cashbackRate;
        this.transferFeeRate = transferFeeRate;
        this.overdraftLimit = overdraftLimit;
        this.privileges = privileges;
    }

    public String getDisplayName() {
        return displayName;
    }

    public double getPerTransactionLimit() {
        return perTransactionLimit;
    }

    public double getDailyLimit() {
        return dailyLimit;
    }

    public double getCashbackRate() {
        return cashbackRate;
    }

    public double getTransferFeeRate() {
        return transferFeeRate;
    }

    public double getOverdraftLimit() {
        return overdraftLimit;
    }

    public List<String> getPrivileges() {
        return privileges;
    }
}
