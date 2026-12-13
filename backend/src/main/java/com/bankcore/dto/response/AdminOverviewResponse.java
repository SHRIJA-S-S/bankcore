package com.bankcore.dto.response;

import java.math.BigDecimal;

public record AdminOverviewResponse(
        long totalCustomers,
        long totalAccounts,
        long activeAccounts,
        long closedAccounts,
        BigDecimal totalActiveBalance,
        long totalTransactions,
        BigDecimal totalTransactionVolume
) {
}
