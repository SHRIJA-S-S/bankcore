package com.bankcore.entity;

import com.bankcore.exception.AccountClosedException;
import com.bankcore.exception.InvalidTransactionException;
import jakarta.persistence.Column;
import jakarta.persistence.DiscriminatorColumn;
import jakarta.persistence.DiscriminatorType;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Inheritance;
import jakarta.persistence.InheritanceType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import jakarta.persistence.Transient;
import jakarta.persistence.Version;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;

/**
 * OOP Concepts Demonstrated in Account:
 *
 * 1. ABSTRACTION:
 *    Account is an abstract base entity that defines the common contract and
 *    shared banking lifecycle (deposit, withdraw, close) while deferring
 *    account-specific withdrawal/limit rules to subclasses via abstract methods.
 *
 * 2. INHERITANCE:
 *    Mapped using JPA SINGLE_TABLE inheritance with discriminator column
 *    "account_type" so SavingsAccount and CurrentAccount reuse core account
 *    identity, customer relationship, optimistic locking, and audit timestamps.
 *
 * 3. ENCAPSULATION:
 *    All fields are private and there is NO public setBalance(...) setter.
 *    Balances change exclusively through deposit() and withdraw(), which enforce
 *    active status, positive BigDecimal amounts, and scale normalization.
 */
@Entity
@Table(name = "accounts")
@Inheritance(strategy = InheritanceType.SINGLE_TABLE)
@DiscriminatorColumn(name = "account_type", discriminatorType = DiscriminatorType.STRING, length = 20)
public abstract class Account {

    protected static final int MONEY_SCALE = 4;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "account_number", nullable = false, unique = true, length = 20)
    private String accountNumber;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    @Column(nullable = false, precision = 19, scale = 4)
    private BigDecimal balance = BigDecimal.ZERO.setScale(MONEY_SCALE, RoundingMode.HALF_EVEN);

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private AccountStatus status = AccountStatus.ACTIVE;

    @Version
    @Column(nullable = false)
    private Long version = 0L;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "closed_at")
    private Instant closedAt;

    protected Account() {
    }

    protected Account(String accountNumber, Customer customer, BigDecimal initialBalance) {
        if (initialBalance == null || initialBalance.compareTo(BigDecimal.ZERO) < 0) {
            throw new InvalidTransactionException("Initial balance cannot be negative");
        }
        this.accountNumber = accountNumber;
        this.customer = customer;
        this.balance = normalizeAmount(initialBalance);
        this.status = AccountStatus.ACTIVE;
    }

    @PrePersist
    protected void onCreate() {
        if (this.createdAt == null) {
            this.createdAt = Instant.now();
        }
    }

    /**
     * Template Method + Encapsulation:
     * Validates active status and positive amount before crediting balance.
     */
    public BigDecimal deposit(BigDecimal amount) {
        ensureActive();
        BigDecimal normalized = validatePositiveAmount(amount, "Deposit amount must be greater than zero");
        this.balance = this.balance.add(normalized).setScale(MONEY_SCALE, RoundingMode.HALF_EVEN);
        return this.balance;
    }

    /**
     * Template Method + Runtime Polymorphism:
     * Common guards (active account, positive amount) live here, while
     * validateWithdrawal(normalized) invokes the subclass-specific rule at runtime.
     */
    public BigDecimal withdraw(BigDecimal amount) {
        ensureActive();
        BigDecimal normalized = validatePositiveAmount(amount, "Withdrawal amount must be greater than zero");
        validateWithdrawal(normalized);
        this.balance = this.balance.subtract(normalized).setScale(MONEY_SCALE, RoundingMode.HALF_EVEN);
        return this.balance;
    }

    /**
     * Safely closes an account only when its balance has been settled to zero.
     */
    public void close() {
        ensureActive();
        if (this.balance.compareTo(BigDecimal.ZERO) != 0) {
            throw new InvalidTransactionException(
                    "Account balance must be exactly 0.00 before closing. Current balance: "
                            + this.balance.setScale(2, RoundingMode.HALF_EVEN));
        }
        this.status = AccountStatus.CLOSED;
        this.closedAt = Instant.now();
    }

    protected void ensureActive() {
        if (this.status != AccountStatus.ACTIVE) {
            throw new AccountClosedException("Account " + this.accountNumber + " is closed and cannot perform operations");
        }
    }

    protected static BigDecimal validatePositiveAmount(BigDecimal amount, String message) {
        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new InvalidTransactionException(message);
        }
        return normalizeAmount(amount);
    }

    protected static BigDecimal normalizeAmount(BigDecimal amount) {
        return amount.setScale(MONEY_SCALE, RoundingMode.HALF_EVEN);
    }

    // Abstract polymorphic contracts implemented differently by SavingsAccount and CurrentAccount
    @Transient
    public abstract AccountType getAccountType();

    protected abstract void validateWithdrawal(BigDecimal amount);

    @Transient
    public abstract BigDecimal getAvailableWithdrawalLimit();

    @Transient
    public abstract String getAccountTermsSummary();

    public Long getId() {
        return id;
    }

    public String getAccountNumber() {
        return accountNumber;
    }

    public Customer getCustomer() {
        return customer;
    }

    public BigDecimal getBalance() {
        return balance;
    }

    public AccountStatus getStatus() {
        return status;
    }

    public Long getVersion() {
        return version;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getClosedAt() {
        return closedAt;
    }
}
