package com.wallet.concurrency;

import com.wallet.model.UserAccount;
import com.wallet.model.UserCategory;
import com.wallet.service.IWalletService;

import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Multi-threaded stress test harness to verify thread safety,
 * synchronization, and deadlock-free concurrent transactions.
 */
public class ConcurrencySimulationHarness {

    public static class SimulationResult {
        public final int totalAttempts;
        public final int successfulTransactions;
        public final int failedTransactions;
        public final double initialTotalBalance;
        public final double finalTotalBalance;
        public final long durationMillis;

        public SimulationResult(int totalAttempts, int successfulTransactions, int failedTransactions,
                                double initialTotalBalance, double finalTotalBalance, long durationMillis) {
            this.totalAttempts = totalAttempts;
            this.successfulTransactions = successfulTransactions;
            this.failedTransactions = failedTransactions;
            this.initialTotalBalance = initialTotalBalance;
            this.finalTotalBalance = finalTotalBalance;
            this.durationMillis = durationMillis;
        }
    }

    public static SimulationResult runStressTest(IWalletService walletService, int threadCount, int iterationsPerThread) {
        // Ensure test accounts exist
        String accA = "SIM-ALICE";
        String accB = "SIM-BOB";
        String accC = "SIM-CHARLIE";

        try {
            walletService.getAccount(accA);
        } catch (Exception e) {
            walletService.registerUser(accA, "Alice StressTest", UserCategory.GOLD, 100_000.0);
        }

        try {
            walletService.getAccount(accB);
        } catch (Exception e) {
            walletService.registerUser(accB, "Bob StressTest", UserCategory.PLATINUM, 100_000.0);
        }

        try {
            walletService.getAccount(accC);
        } catch (Exception e) {
            walletService.registerUser(accC, "Charlie StressTest", UserCategory.SILVER, 100_000.0);
        }

        double initialTotal = walletService.getAccount(accA).getBalance()
                + walletService.getAccount(accB).getBalance()
                + walletService.getAccount(accC).getBalance();

        int totalTasks = threadCount * iterationsPerThread;
        ExecutorService executor = Executors.newFixedThreadPool(threadCount);
        CountDownLatch startSignal = new CountDownLatch(1);
        CountDownLatch doneSignal = new CountDownLatch(totalTasks);

        AtomicInteger successCounter = new AtomicInteger(0);
        AtomicInteger failCounter = new AtomicInteger(0);

        long startTime = System.currentTimeMillis();

        for (int i = 0; i < totalTasks; i++) {
            final int taskId = i;
            executor.submit(() -> {
                try {
                    // Wait until all threads are ready, to simulate extreme concurrency
                    startSignal.await();

                    int operation = taskId % 5;
                    double amount = 10.0 + (taskId % 50);

                    switch (operation) {
                        case 0:
                            // Simultaneous bidirectional transfers: A -> B
                            walletService.transfer(accA, accB, amount, "Sim Transfer A->B #" + taskId);
                            successCounter.incrementAndGet();
                            break;
                        case 1:
                            // Simultaneous bidirectional transfers: B -> A (Deadlock test!)
                            walletService.transfer(accB, accA, amount, "Sim Transfer B->A #" + taskId);
                            successCounter.incrementAndGet();
                            break;
                        case 2:
                            // Transfer B -> C
                            walletService.transfer(accB, accC, amount, "Sim Transfer B->C #" + taskId);
                            successCounter.incrementAndGet();
                            break;
                        case 3:
                            // Concurrent Deposit into Charlie
                            walletService.deposit(accC, amount, "Sim Deposit Charlie #" + taskId);
                            successCounter.incrementAndGet();
                            break;
                        case 4:
                            // Concurrent Withdrawal from Charlie
                            walletService.withdraw(accC, amount, "Sim Withdraw Charlie #" + taskId);
                            successCounter.incrementAndGet();
                            break;
                    }
                } catch (Exception e) {
                    failCounter.incrementAndGet();
                } finally {
                    doneSignal.countDown();
                }
            });
        }

        // Fire all threads simultaneously!
        startSignal.countDown();

        try {
            boolean completedInTime = doneSignal.await(30, TimeUnit.SECONDS);
            if (!completedInTime) {
                System.err.println("Warning: Stress test timed out! Possible deadlock or starvation.");
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        } finally {
            executor.shutdown();
        }

        long duration = System.currentTimeMillis() - startTime;
        double finalTotal = walletService.getAccount(accA).getBalance()
                + walletService.getAccount(accB).getBalance()
                + walletService.getAccount(accC).getBalance();

        return new SimulationResult(
                totalTasks,
                successCounter.get(),
                failCounter.get(),
                initialTotal,
                finalTotal,
                duration
        );
    }
}
