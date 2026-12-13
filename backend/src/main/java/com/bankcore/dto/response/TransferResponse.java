package com.bankcore.dto.response;

import java.math.BigDecimal;
import java.time.Instant;

public record TransferResponse(
        String transactionRef,
        String fromAccountNumber,
        String toAccountNumber,
        BigDecimal amount,
        BigDecimal senderBalanceAfter,
        String status,
        Instant createdAt
) {
}
