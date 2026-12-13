package com.bankcore.dto.request;

import com.bankcore.entity.AccountType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public record CreateAccountRequest(
        @NotNull(message = "Account type is required (SAVINGS or CURRENT)")
        AccountType accountType,

        @NotNull(message = "Initial deposit is required")
        @DecimalMin(value = "0.00", message = "Initial deposit cannot be negative")
        @Digits(integer = 15, fraction = 2, message = "Initial deposit can have at most 2 decimal places")
        BigDecimal initialDeposit
) {
}
