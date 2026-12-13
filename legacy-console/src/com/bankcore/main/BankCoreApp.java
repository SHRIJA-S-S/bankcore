package com.bankcore.main;

import com.bankcore.model.Account;
import com.bankcore.model.Customer;
import com.bankcore.model.Transaction;

/**
 * BankCoreApp coordinates the application startup and user flow.
 *
 * Why this class exists:
 * Keeping application workflow logic inside BankCoreApp instead of putting
 * everything inside Main.main() keeps the entry point clean and follows the
 * Single Responsibility Principle. In Milestone 3, this class will host the
 * interactive console menu.
 */
public class BankCoreApp {

    /**
     * Starts the Milestone 1 verification demo.
     * Creates sample model objects to verify that packages, imports,
     * constructors, and relationships between Customer, Account, and Transaction work.
     */
    public void start() {
        printBanner();

        // Step 1: Create a sample Customer object (model.Customer)
        Customer sampleCustomer = new Customer(
                "CUST-1001",
                "Aarav Sharma",
                "aarav.sharma@example.com",
                "+91-9876543210"
        );

        // Step 2: Create a sample Account linked to that Customer (model.Account)
        Account sampleAccount = new Account(
                "BC-10001",
                sampleCustomer,
                5000.00,
                "SAVINGS"
        );

        // Step 3: Create a sample Transaction representing the opening deposit (model.Transaction)
        Transaction openingTransaction = new Transaction(
                "TXN-10001",
                sampleAccount.getAccountNumber(),
                "DEPOSIT",
                5000.00,
                "Initial opening deposit"
        );

        // Step 4: Display the initialized objects to confirm Milestone 1 setup
        System.out.println("Milestone 1 Verification: Package & Class Design Check");
        System.out.println("------------------------------------------------------");
        System.out.println("Customer    : " + sampleCustomer);
        System.out.println("Account     : " + sampleAccount);
        System.out.println("Transaction : " + openingTransaction);
        System.out.println("------------------------------------------------------");
        System.out.println("Status: Milestone 1 project setup and model classes verified successfully!");
    }

    /**
     * Prints a clean application banner when BankCore starts.
     */
    private void printBanner() {
        System.out.println("======================================================");
        System.out.println("         Welcome to BankCore (Java OOP System)        ");
        System.out.println("======================================================");
    }
}
