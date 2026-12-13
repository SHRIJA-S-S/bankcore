package com.bankcore.dto.response;

import com.bankcore.entity.Account;
import com.bankcore.entity.AccountStatus;
import com.bankcore.entity.AccountType;
import com.bankcore.entity.CurrentAccount;
import com.bankcore.entity.SavingsAccount;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;

public record AccountResponse(
        Long id,
        String accountNumber,
        String maskedAccountNumber,
        AccountType accountType,
        BigDecimal balance,
        BigDecimal availableWithdrawalLimit,
        BigDecimal minimumBalance,
        BigDecimal overdraftLimit,
        BigDecimal interestRate,
        AccountStatus status,
        String termsSummary,
        String customerCode,
        String ownerName,
        Instant createdAt,
        Instant closedAt
) {
    public static AccountResponse from(Account account) {
        BigDecimal minBalance = null;
        BigDecimal overdraft = null;
        BigDecimal interestRate = null;

        if (account instanceof SavingsAccount savings) {
            minBalance = scale2(savings.getMinimumBalance());
            interestRate = savings.getInterestRate();
        } else if (account instanceof CurrentAccount current) {
            overdraft = scale2(current.getOverdraftLimit());
        }

        return new AccountResponse(
                account.getId(),
                account.getAccountNumber(),
                maskAccountNumber(account.getAccountNumber()),
                account.getAccountType(),
                scale2(account.getBalance()),
                scale2(account.getAvailableWithdrawalLimit()),
                minBalance,
                overdraft,
                interestRate,
                account.getStatus(),
                account.getAccountTermsSummary(),
                account.getCustomer().getCustomerCode(),
                account.getCustomer().getFullName(),
                account.getCreatedAt(),
                account.getClosedAt()
        );
    }

    private static BigDecimal scale2(BigDecimal value) {
        return value != null ? value.setScale(2, RoundingMode.HALF_EVEN) : null;
    }

    private static String maskAccountNumber(String accountNumber) {
        if (accountNumber == null || accountNumber.length() <= 4) {
            return accountNumber;
        }
        String last4 = accountNumber.substring(accountNumber.length() - 4);
        return "XXXX-XXXX-" + last4;
    }
}
