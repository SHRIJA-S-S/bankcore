package com.bankcore.service;

import com.bankcore.dto.request.CreateAccountRequest;
import com.bankcore.dto.response.AccountResponse;

import java.util.List;

/**
 * Abstraction: Contract for customer bank account lifecycle operations.
 */
public interface AccountService {
    AccountResponse createAccount(String userEmail, CreateAccountRequest request);
    List<AccountResponse> getMyAccounts(String userEmail);
    AccountResponse getAccountDetails(String userEmail, String accountNumber, boolean isAdmin);
    AccountResponse closeAccount(String userEmail, String accountNumber, boolean isAdmin);
}
