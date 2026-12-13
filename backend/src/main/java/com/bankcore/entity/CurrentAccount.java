package com.bankcore.entity;

import com.bankcore.exception.InsufficientBalanceException;
import jakarta.persistence.Column;
import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;

import java.math.BigDecimal;
import java.math.RoundingMode;

/**
 * OOP Concepts: INHERITANCE & RUNTIME POLYMORPHISM
 *
 * CurrentAccount extends Account for business/high-frequency transactions and
 * overrides withdrawal validation to permit spending up to its overdraftLimit.
 */
@Entity
@DiscriminatorValue("CURRENT")
public class CurrentAccount extends Account {

    public static final BigDecimal DEFAULT_OVERDRAFT_LIMIT = new BigDecimal("25000.0000");

    @Column(name = "overdraft_limit", precision = 19, scale = 4)
    private BigDecimal overdraftLimit;

    protected CurrentAccount() {
    }

    public CurrentAccount(String accountNumber, Customer customer, BigDecimal initialBalance,
                          BigDecimal overdraftLimit) {
        super(accountNumber, customer, initialBalance);
        this.overdraftLimit = overdraftLimit != null
                ? normalizeAmount(overdraftLimit.max(BigDecimal.ZERO))
                : DEFAULT_OVERDRAFT_LIMIT;
    }

    @Override
    public AccountType getAccountType() {
        return AccountType.CURRENT;
    }

    /**
     * Polymorphic override: Current accounts may draw down to -overdraftLimit.
     */
    @Override
    protected void validateWithdrawal(BigDecimal amount) {
        BigDecimal limit = overdraftLimit != null ? overdraftLimit : BigDecimal.ZERO;
        BigDecimal minimumAllowed = limit.negate();
        BigDecimal projectedBalance = getBalance().subtract(amount);
        if (projectedBalance.compareTo(minimumAllowed) < 0) {
            throw new InsufficientBalanceException(
                    "Insufficient funds. Withdrawal exceeds balance plus overdraft limit of "
                            + limit.setScale(2, RoundingMode.HALF_EVEN)
                            + ". Available to withdraw: "
                            + getAvailableWithdrawalLimit().setScale(2, RoundingMode.HALF_EVEN));
        }
    }

    @Override
    public BigDecimal getAvailableWithdrawalLimit() {
        BigDecimal limit = overdraftLimit != null ? overdraftLimit : BigDecimal.ZERO;
        BigDecimal available = getBalance().add(limit);
        return available.compareTo(BigDecimal.ZERO) > 0
                ? available.setScale(MONEY_SCALE, RoundingMode.HALF_EVEN)
                : BigDecimal.ZERO.setScale(MONEY_SCALE, RoundingMode.HALF_EVEN);
    }

    @Override
    public String getAccountTermsSummary() {
        return "Current Account (Overdraft Limit: "
                + (overdraftLimit != null ? overdraftLimit.setScale(2, RoundingMode.HALF_EVEN) : "0.00")
                + ")";
    }

    public BigDecimal getOverdraftLimit() {
        return overdraftLimit;
    }
}
