package com.bankcore.service;

import com.bankcore.dto.request.DepositRequest;
import com.bankcore.dto.request.TransferRequest;
import com.bankcore.dto.request.WithdrawRequest;
import com.bankcore.dto.response.PagedResponse;
import com.bankcore.dto.response.TransactionResponse;
import com.bankcore.dto.response.TransferResponse;
import com.bankcore.entity.TransactionType;

import java.time.Instant;

/**
 * Abstraction: Contract for monetary transactions and ledger queries.
 */
public interface TransactionService {
    TransactionResponse deposit(String userEmail, DepositRequest request, String idempotencyKey);
    TransactionResponse withdraw(String userEmail, WithdrawRequest request, String idempotencyKey);
    TransferResponse transfer(String userEmail, TransferRequest request, String idempotencyKey);
    PagedResponse<TransactionResponse> getAccountTransactions(
            String userEmail,
            String accountNumber,
            boolean isAdmin,
            TransactionType type,
            Instant startDate,
            Instant endDate,
            String search,
            int page,
            int size
    );
}
