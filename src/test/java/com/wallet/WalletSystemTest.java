package com.wallet;

import com.wallet.concurrency.ConcurrencySimulationHarness;
import com.wallet.exception.InsufficientFundsException;
import com.wallet.exception.SelfTransferException;
import com.wallet.exception.TransactionLimitExceededException;
import com.wallet.model.Transaction;
import com.wallet.model.UserAccount;
import com.wallet.model.UserCategory;
import com.wallet.repository.InMemoryTransactionRepository;
import com.wallet.repository.InMemoryUserRepository;
import com.wallet.service.WalletService;

import java.util.List;

/**
 * Automated test suite for Multi-User Digital Wallet System.
 * Can be run as a standard standalone Java main test runner or JUnit test.
 */
public class WalletSystemTest {

    public static void main(String[] args) {
        System.out.println(">>> RUNNING WALLET SYSTEM AUTOMATED VERIFICATION SUITE <<<\n");
        int passed = 0;
        int total = 0;

        total++;
        if (testDepositAndBalance()) passed++;

        total++;
        if (testCategoryLimitsAndFees()) passed++;

        total++;
        if (testCashbackPolicy()) passed++;

        total++;
        if (testTransferAndDeadlockPrevention()) passed++;

        total++;
        if (testConcurrentStressTest()) passed++;

        System.out.printf("\n>>> TEST RESULTS: %d / %d TESTS PASSED <<<\n", passed, total);
        if (passed == total) {
            System.out.println("SUCCESS: ALL CORE SYSTEM SPECIFICATIONS SATISFIED!");
        } else {
            System.err.println("FAILURE: Some test cases failed.");
            System.exit(1);
        }
    }

    private static boolean testDepositAndBalance() {
        System.out.print("[TEST 1] Deposit and Balance Verification... ");
        try {
            WalletService service = new WalletService(new InMemoryUserRepository(), new InMemoryTransactionRepository());
            UserAccount acc = service.registerUser("T1", "Alice", UserCategory.STANDARD, 100.0);
            service.deposit("T1", 50.0, "Test deposit");

            if (acc.getBalance() != 150.0) {
                System.out.println("FAILED: Expected 150.0 but got " + acc.getBalance());
                return false;
            }
            System.out.println("PASSED");
            return true;
        } catch (Exception e) {
            System.out.println("FAILED: " + e.getMessage());
            return false;
        }
    }

    private static boolean testCategoryLimitsAndFees() {
        System.out.print("[TEST 2] Category Limits & Overdraft Enforcement... ");
        try {
            WalletService service = new WalletService(new InMemoryUserRepository(), new InMemoryTransactionRepository());
            // Standard user has per-tx limit of $1,000
            service.registerUser("T2_STD", "Bob", UserCategory.STANDARD, 5000.0);

            try {
                service.withdraw("T2_STD", 1500.0, "Over-limit withdrawal");
                System.out.println("FAILED: Should have thrown TransactionLimitExceededException");
                return false;
            } catch (TransactionLimitExceededException e) {
                // Expected!
            }

            // Test Overdraft: Gold gets $500 overdraft
            UserAccount gold = service.registerUser("T2_GOLD", "Charlie", UserCategory.GOLD, 50.0);
            // Withdrawing 300 should succeed using overdraft (50 balance + 500 overdraft = 550 max)
            service.withdraw("T2_GOLD", 300.0, "Overdraft test");
            if (gold.getBalance() > 0) {
                System.out.println("FAILED: Gold balance should be negative after overdraft");
                return false;
            }

            System.out.println("PASSED");
            return true;
        } catch (Exception e) {
            System.out.println("FAILED: " + e.getMessage());
            return false;
        }
    }

    private static boolean testCashbackPolicy() {
        System.out.print("[TEST 3] Category Tiered Cashback Policies... ");
        try {
            WalletService service = new WalletService(new InMemoryUserRepository(), new InMemoryTransactionRepository());
            UserAccount plat = service.registerUser("T3_PLAT", "Bruce", UserCategory.PLATINUM, 10000.0);
            service.registerUser("T3_RCV", "Clark", UserCategory.STANDARD, 1000.0);

            // Platinum transfers $1,000 -> earns 5% ($50) cashback
            service.transfer("T3_PLAT", "T3_RCV", 1000.0, "Platinum VIP transfer");

            if (plat.getCashbackBalance() != 50.0) {
                System.out.printf("FAILED: Expected $50.0 cashback, got $%.2f%n", plat.getCashbackBalance());
                return false;
            }
            System.out.println("PASSED");
            return true;
        } catch (Exception e) {
            System.out.println("FAILED: " + e.getMessage());
            return false;
        }
    }

    private static boolean testTransferAndDeadlockPrevention() {
        System.out.print("[TEST 4] Inter-Wallet Transfer & Self-Transfer Prevention... ");
        try {
            WalletService service = new WalletService(new InMemoryUserRepository(), new InMemoryTransactionRepository());
            UserAccount u1 = service.registerUser("U1", "User 1", UserCategory.GOLD, 1000.0);
            UserAccount u2 = service.registerUser("U2", "User 2", UserCategory.GOLD, 1000.0);

            // Self-transfer should fail
            try {
                service.transfer("U1", "U1", 100.0, "Self transfer");
                System.out.println("FAILED: Should throw SelfTransferException");
                return false;
            } catch (SelfTransferException e) {
                // Expected!
            }

            // Normal transfer: U1 -> U2 ($200)
            service.transfer("U1", "U2", 200.0, "Valid transfer");

            if (u2.getBalance() != 1200.0) {
                System.out.println("FAILED: Recipient did not receive funds");
                return false;
            }

            System.out.println("PASSED");
            return true;
        } catch (Exception e) {
            System.out.println("FAILED: " + e.getMessage());
            return false;
        }
    }

    private static boolean testConcurrentStressTest() {
        System.out.print("[TEST 5] Multithreading Concurrency & Deadlock Stress Test... ");
        try {
            WalletService service = new WalletService(new InMemoryUserRepository(), new InMemoryTransactionRepository());
            ConcurrencySimulationHarness.SimulationResult res =
                    ConcurrencySimulationHarness.runStressTest(service, 16, 20);

            if (res.successfulTransactions == 0) {
                System.out.println("FAILED: No transactions succeeded.");
                return false;
            }

            System.out.printf("PASSED (%d concurrent ops in %d ms)%n", res.totalAttempts, res.durationMillis);
            return true;
        } catch (Exception e) {
            System.out.println("FAILED: " + e.getMessage());
            return false;
        }
    }
}
