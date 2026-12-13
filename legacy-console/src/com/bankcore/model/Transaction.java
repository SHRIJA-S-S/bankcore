package com.bankcore.model;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

/**
 * Transaction represents a single financial event on an account
 * (such as a deposit, withdrawal, or transfer).
 *
 * Why this class exists:
 * Recording each operation as a separate Transaction object allows the bank
 * to maintain an audit trail and display transaction history in Milestone 4
 * (and persist it into a "transactions" database table in Milestone 6).
 */
public class Transaction {

    private static final DateTimeFormatter FORMATTER =
            DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    private String transactionId;
    private String accountNumber;
    private String type; // e.g., "DEPOSIT", "WITHDRAWAL", "TRANSFER_IN", "TRANSFER_OUT"
    private double amount;
    private LocalDateTime timestamp;
    private String description;

    /**
     * Constructor to create a Transaction record with the current date and time.
     *
     * @param transactionId Unique ID for this transaction (e.g., "TXN-5001")
     * @param accountNumber Account number affected by this transaction
     * @param type          Type of transaction (e.g., "DEPOSIT")
     * @param amount        Monetary amount involved in the transaction
     * @param description   Human-readable note explaining the transaction
     */
    public Transaction(String transactionId, String accountNumber, String type,
                       double amount, String description) {
        this.transactionId = transactionId;
        this.accountNumber = accountNumber;
        this.type = type;
        this.amount = amount;
        this.timestamp = LocalDateTime.now(); // Automatically captures exact creation time
        this.description = description;
    }

    public String getTransactionId() {
        return transactionId;
    }

    public String getAccountNumber() {
        return accountNumber;
    }

    public String getType() {
        return type;
    }

    public double getAmount() {
        return amount;
    }

    public LocalDateTime getTimestamp() {
        return timestamp;
    }

    public String getDescription() {
        return description;
    }

    /**
     * Returns a formatted representation of the transaction for console logs and history views.
     */
    @Override
    public String toString() {
        return "Transaction{" +
                "transactionId='" + transactionId + '\'' +
                ", accountNumber='" + accountNumber + '\'' +
                ", type='" + type + '\'' +
                ", amount=" + String.format("%.2f", amount) +
                ", timestamp=" + timestamp.format(FORMATTER) +
                ", description='" + description + '\'' +
                '}';
    }
}
