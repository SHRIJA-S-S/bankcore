package com.bankcore.model;

/**
 * Customer represents a person who holds one or more bank accounts in BankCore.
 *
 * Why this class exists:
 * Instead of mixing personal details (name, email, phone) inside the Account class,
 * we separate customer data into its own model class. This follows the Single
 * Responsibility Principle and prepares the project for future database tables
 * (e.g., a "customers" table linked to an "accounts" table in Milestone 6).
 */
public class Customer {

    // Private fields protect customer data from direct external modification (Encapsulation preview)
    private String customerId;
    private String fullName;
    private String email;
    private String phoneNumber;

    /**
     * Constructor to initialize a new Customer object with essential details.
     *
     * @param customerId  Unique identifier for the customer (e.g., "CUST-1001")
     * @param fullName    Customer's full legal name
     * @param email       Customer's contact email address
     * @param phoneNumber Customer's contact phone number
     */
    public Customer(String customerId, String fullName, String email, String phoneNumber) {
        this.customerId = customerId;
        this.fullName = fullName;
        this.email = email;
        this.phoneNumber = phoneNumber;
    }

    // Getter methods allow other classes to read customer properties safely
    public String getCustomerId() {
        return customerId;
    }

    public String getFullName() {
        return fullName;
    }

    public String getEmail() {
        return email;
    }

    public String getPhoneNumber() {
        return phoneNumber;
    }

    // Setter methods allow controlled updates to mutable contact details
    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public void setPhoneNumber(String phoneNumber) {
        this.phoneNumber = phoneNumber;
    }

    /**
     * Returns a readable text summary of the customer.
     * Useful for displaying customer info in the console and debugging.
     */
    @Override
    public String toString() {
        return "Customer{" +
                "customerId='" + customerId + '\'' +
                ", fullName='" + fullName + '\'' +
                ", email='" + email + '\'' +
                ", phoneNumber='" + phoneNumber + '\'' +
                '}';
    }
}
