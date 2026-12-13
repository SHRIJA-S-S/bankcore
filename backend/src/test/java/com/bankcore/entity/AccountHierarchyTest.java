package com.bankcore.entity;

import com.bankcore.exception.AccountClosedException;
import com.bankcore.exception.InsufficientBalanceException;
import com.bankcore.exception.InvalidTransactionException;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/**
 * Verifies all four OOP pillars (Encapsulation, Inheritance, Polymorphism, Abstraction)
 * directly on the Account -> SavingsAccount / CurrentAccount hierarchy.
 */
class AccountHierarchyTest {

    private Customer sampleCustomer() {
        User user = new User("oop@bankcore.local", "hashed-secret");
        return new Customer(user, "CUST-OOP1", "Kavya Nair", "+91-9000011111", "Bengaluru");
    }

    @Test
    void runtimePolymorphismAppliesDifferentWithdrawalRulesPerAccountType() {
        Customer customer = sampleCustomer();

        // Both referenced through abstract parent type Account (Abstraction + Inheritance)
        Account savings = new SavingsAccount(
                "BC1000000001",
                customer,
                new BigDecimal("2000.00"),
                new BigDecimal("1000.00"),
                new BigDecimal("3.50")
        );
        Account current = new CurrentAccount(
                "BC1000000002",
                customer,
                new BigDecimal("2000.00"),
                new BigDecimal("5000.00")
        );

        // Savings cannot go below minimumBalance (1000.00) -> max withdrawable is 1000.00
        assertThat(savings.getAvailableWithdrawalLimit()).isEqualByComparingTo("1000.00");
        assertThatThrownBy(() -> savings.withdraw(new BigDecimal("1500.00")))
                .isInstanceOf(InsufficientBalanceException.class);

        // Current can draw down to -overdraftLimit (-5000.00) -> max withdrawable is 7000.00
        assertThat(current.getAvailableWithdrawalLimit()).isEqualByComparingTo("7000.00");
        BigDecimal afterOverdraft = current.withdraw(new BigDecimal("3500.00"));
        assertThat(afterOverdraft).isEqualByComparingTo("-1500.00");

        // Exceeding overdraft limit is rejected
        assertThatThrownBy(() -> current.withdraw(new BigDecimal("4000.00")))
                .isInstanceOf(InsufficientBalanceException.class);
    }

    @Test
    void encapsulationRejectsNegativeAmountsAndOperationsOnClosedAccount() {
        Customer customer = sampleCustomer();
        Account savings = new SavingsAccount(
                "BC1000000003",
                customer,
                new BigDecimal("500.00"),
                BigDecimal.ZERO,
                new BigDecimal("3.50")
        );

        assertThatThrownBy(() -> savings.deposit(new BigDecimal("-10.00")))
                .isInstanceOf(InvalidTransactionException.class);

        // Cannot close with non-zero balance
        assertThatThrownBy(savings::close)
                .isInstanceOf(InvalidTransactionException.class);

        // Withdraw full balance to 0.00, then close safely
        savings.withdraw(new BigDecimal("500.00"));
        savings.close();
        assertThat(savings.getStatus()).isEqualTo(AccountStatus.CLOSED);

        // Closed accounts reject deposits and withdrawals
        assertThatThrownBy(() -> savings.deposit(new BigDecimal("100.00")))
                .isInstanceOf(AccountClosedException.class);
        assertThatThrownBy(() -> savings.withdraw(new BigDecimal("10.00")))
                .isInstanceOf(AccountClosedException.class);
    }
}
