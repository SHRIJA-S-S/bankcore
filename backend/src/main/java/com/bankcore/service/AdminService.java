package com.bankcore.service;

import com.bankcore.dto.response.AccountResponse;
import com.bankcore.dto.response.AdminOverviewResponse;
import com.bankcore.dto.response.CustomerProfileResponse;
import com.bankcore.dto.response.PagedResponse;
import com.bankcore.dto.response.TransactionResponse;
import com.bankcore.entity.AccountStatus;
import com.bankcore.entity.TransactionType;

public interface AdminService {
    AdminOverviewResponse getOverview();
    PagedResponse<CustomerProfileResponse> searchCustomers(String query, int page, int size);
    PagedResponse<AccountResponse> searchAccounts(AccountStatus status, String query, int page, int size);
    PagedResponse<TransactionResponse> searchTransactions(TransactionType type, String search, int page, int size);
    AccountResponse closeAccountByAdmin(String accountNumber);
}
