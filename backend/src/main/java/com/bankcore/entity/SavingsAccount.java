package com.bankcore.entity;

import com.bankcore.exception.InsufficientBalanceException;
import com.bankcore.exception.InvalidTransactionException;
import jakarta.persistence.Column;
import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;

import java.math.BigDecimal;
import java.math.RoundingMode;

/**
 * OOP Concepts: INHERITANCE & RUNTIME POLYMORPHISM
 *
 * SavingsAccount extends Account and overrides withdrawal validation so that
 * withdrawals cannot drop the account below its configured minimumBalance.
 * It also stores an annual interestRate.
 */
@Entity
@DiscriminatorValue("SAVINGS")
public class SavingsAccount extends Account {

    public static final BigDecimal DEFAULT_MINIMUM_BALANCE = BigDecimal.ZERO.setScale(MONEY_SCALE, RoundingMode.HALF_EVEN);
    public static final BigDecimal DEFAULT_INTEREST_RATE = new BigDecimal("3.50");

    @Column(name = "minimum_balance", precision = 19, scale = 4)
    private BigDecimal minimumBalance;

    @Column(name = "interest_rate", precision = 5, scale = 2)
    private BigDecimal interestRate;

    protected SavingsAccount() {
    }

    public SavingsAccount(String accountNumber, Customer customer, BigDecimal initialBalance,
                          BigDecimal minimumBalance, BigDecimal interestRate) {
        super(accountNumber, customer, initialBalance);
        BigDecimal minBal = minimumBalance != null ? normalizeAmount(minimumBalance) : DEFAULT_MINIMUM_BALANCE;
        if (getBalance().compareTo(minBal) < 0) {
            throw new InvalidTransactionException(
                    "Initial deposit for a Savings account must be at least " + minBal.setScale(2, RoundingMode.HALF_EVEN));
        }
        this.minimumBalance = minBal;
        this.interestRate = interestRate != null ? interestRate.setScale(2, RoundingMode.HALF_EVEN) : DEFAULT_INTEREST_RATE;
    }

    @Override
    public AccountType getAccountType() {
        return AccountType.SAVINGS;
    }

    /**
     * Polymorphic override: Savings accounts must preserve minimumBalance after withdrawal.
     */
    @Override
    protected void validateWithdrawal(BigDecimal amount) {
        BigDecimal effectiveMinimum = minimumBalance != null ? minimumBalance : BigDecimal.ZERO;
        BigDecimal projectedBalance = getBalance().subtract(amount);
        if (projectedBalance.compareTo(effectiveMinimum) < 0) {
            throw new InsufficientBalanceException(
                    "Insufficient withdrawable funds. Savings account requires a minimum balance of "
                            + effectiveMinimum.setScale(2, RoundingMode.HALF_EVEN)
                            + ". Available to withdraw: "
                            + getAvailableWithdrawalLimit().setScale(2, RoundingMode.HALF_EVEN));
        }
    }

    @Override
    public BigDecimal getAvailableWithdrawalLimit() {
        BigDecimal effectiveMinimum = minimumBalance != null ? minimumBalance : BigDecimal.ZERO;
        BigDecimal available = getBalance().subtract(effectiveMinimum);
        return available.compareTo(BigDecimal.ZERO) > 0
                ? available.setScale(MONEY_SCALE, RoundingMode.HALF_EVEN)
                : BigDecimal.ZERO.setScale(MONEY_SCALE, RoundingMode.HALF_EVEN);
    }

    @Override
    public String getAccountTermsSummary() {
        return "Savings Account (Min Balance: "
                + (minimumBalance != null ? minimumBalance.setScale(2, RoundingMode.HALF_EVEN) : "0.00")
                + ", Interest: " + (interestRate != null ? interestRate : DEFAULT_INTEREST_RATE) + "% p.a.)";
    }

    public BigDecimal getMinimumBalance() {
        return minimumBalance;
    }

    public BigDecimal getInterestRate() {
        return interestRate;
    }
}
