package com.wallet;

import com.wallet.model.UserCategory;
import com.wallet.repository.ITransactionRepository;
import com.wallet.repository.IUserRepository;
import com.wallet.repository.InMemoryTransactionRepository;
import com.wallet.repository.InMemoryUserRepository;
import com.wallet.service.IWalletService;
import com.wallet.service.WalletService;
import com.wallet.ui.ConsoleMenu;

/**
 * Main application entry point for the Multi-User Digital Wallet System.
 */
public class Main {
    public static void main(String[] args) {
        // Initialize thread-safe repositories using Java Collections
        IUserRepository userRepository = new InMemoryUserRepository();
        ITransactionRepository transactionRepository = new InMemoryTransactionRepository();

        // Initialize core wallet service
        IWalletService walletService = new WalletService(userRepository, transactionRepository);

        // Pre-seed demo users across various tiers to demonstrate OOP hierarchy & privileges
        seedDemoData(walletService);

        // Launch the interactive menu-driven CLI
        ConsoleMenu menu = new ConsoleMenu(walletService);
        menu.start();
    }

    private static void seedDemoData(IWalletService walletService) {
        // Standard User
        walletService.registerUser("ACC101", "Emma Watson", UserCategory.STANDARD, 2500.0);

        // Silver User
        walletService.registerUser("ACC102", "Alex Mercer", UserCategory.SILVER, 8000.0);

        // Gold User
        walletService.registerUser("ACC103", "Sarah Connor", UserCategory.GOLD, 25000.0);

        // Platinum VIP User
        walletService.registerUser("ACC104", "Bruce Wayne", UserCategory.PLATINUM, 150000.0);

        // Perform a few initial transactions to populate statement history
        walletService.deposit("ACC101", 500.0, "Salary top-up");
        walletService.transfer("ACC103", "ACC101", 200.0, "Consulting fee payment");
        walletService.transfer("ACC104", "ACC102", 1500.0, "VIP partnership retainer");
    }
}
