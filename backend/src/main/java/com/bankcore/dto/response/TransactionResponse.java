package com.bankcore.dto.response;

import com.bankcore.entity.Transaction;
import com.bankcore.entity.TransactionStatus;
import com.bankcore.entity.TransactionType;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;

public record TransactionResponse(
        String transactionRef,
        String accountNumber,
        String counterpartyAccountNumber,
        TransactionType type,
        BigDecimal debit,
        BigDecimal credit,
        BigDecimal amount,
        BigDecimal balanceAfter,
        TransactionStatus status,
        String description,
        Instant createdAt
) {
    public static TransactionResponse from(Transaction tx) {
        BigDecimal scaledAmount = tx.getAmount().setScale(2, RoundingMode.HALF_EVEN);
        boolean isDebit = tx.getType() == TransactionType.WITHDRAWAL || tx.getType() == TransactionType.TRANSFER_OUT;

        return new TransactionResponse(
                tx.getTransactionRef(),
                tx.getAccount().getAccountNumber(),
                tx.getCounterpartyAccount() != null ? tx.getCounterpartyAccount().getAccountNumber() : null,
                tx.getType(),
                isDebit ? scaledAmount : BigDecimal.ZERO.setScale(2, RoundingMode.HALF_EVEN),
                isDebit ? BigDecimal.ZERO.setScale(2, RoundingMode.HALF_EVEN) : scaledAmount,
                scaledAmount,
                tx.getBalanceAfter().setScale(2, RoundingMode.HALF_EVEN),
                tx.getStatus(),
                tx.getDescription(),
                tx.getCreatedAt()
        );
    }
}
