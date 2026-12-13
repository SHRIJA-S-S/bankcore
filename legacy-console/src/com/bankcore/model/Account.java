package com.bankcore.model;

/**
 * Account represents the core blueprint of a bank account in BankCore.
 *
 * Why this class exists:
 * It models what every bank account has in common: an account number, an owner
 * (Customer), a balance, and an active/closed status.
 *
 * Milestone 1 Design Note:
 * Right now, Account is a concrete class so we can verify our initial class
 * design and object relationships. In Milestone 2, we will evolve this class
 * into an abstract parent class with specialized child classes such as
 * SavingsAccount and CurrentAccount to demonstrate Inheritance, Polymorphism,
 * and Abstraction.
 */
public class Account {

    // Sensitive account attributes kept private so outside code cannot alter them directly
    private String accountNumber;
    private Customer customer;
    private double balance; // Note: Milestone 1 uses double for beginner simplicity; production systems use BigDecimal
    private String accountType;
    private boolean active;

    /**
     * Constructor to create a new Account linked to a Customer.
     *
     * @param accountNumber Unique bank account number (e.g., "BC-10001")
     * @param customer      The Customer object who owns this account
     * @param initialBalance Starting balance when the account is opened
     * @param accountType   Label describing the account kind (e.g., "SAVINGS" or "CURRENT")
     */
    public Account(String accountNumber, Customer customer, double initialBalance, String accountType) {
        this.accountNumber = accountNumber;
        this.customer = customer;
        this.balance = initialBalance;
        this.accountType = accountType;
        this.active = true; // Every newly opened account starts in an active state
    }

    // Getter methods expose account details in a controlled, read-only manner
    public String getAccountNumber() {
        return accountNumber;
    }

    public Customer getCustomer() {
        return customer;
    }

    public double getBalance() {
        return balance;
    }

    public String getAccountType() {
        return accountType;
    }

    public boolean isActive() {
        return active;
    }

    /**
     * Returns a formatted summary string of the account and its owner.
     */
    @Override
    public String toString() {
        return "Account{" +
                "accountNumber='" + accountNumber + '\'' +
                ", owner='" + (customer != null ? customer.getFullName() : "N/A") + '\'' +
                ", accountType='" + accountType + '\'' +
                ", balance=" + String.format("%.2f", balance) +
                ", status=" + (active ? "ACTIVE" : "CLOSED") +
                '}';
    }
}
