package com.bankcore.service.impl;

import com.bankcore.dto.request.CreateAccountRequest;
import com.bankcore.dto.response.AccountResponse;
import com.bankcore.entity.Account;
import com.bankcore.entity.AccountStatus;
import com.bankcore.entity.AccountType;
import com.bankcore.entity.CurrentAccount;
import com.bankcore.entity.Customer;
import com.bankcore.entity.SavingsAccount;
import com.bankcore.entity.Transaction;
import com.bankcore.entity.TransactionStatus;
import com.bankcore.entity.TransactionType;
import com.bankcore.exception.DuplicateResourceException;
import com.bankcore.exception.ResourceNotFoundException;
import com.bankcore.exception.UnauthorizedAccessException;
import com.bankcore.repository.AccountRepository;
import com.bankcore.repository.CustomerRepository;
import com.bankcore.repository.TransactionRepository;
import com.bankcore.service.AccountNumberGenerator;
import com.bankcore.service.AccountService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Service
public class AccountServiceImpl implements AccountService {

    private final AccountRepository accountRepository;
    private final CustomerRepository customerRepository;
    private final TransactionRepository transactionRepository;
    private final AccountNumberGenerator accountNumberGenerator;

    public AccountServiceImpl(AccountRepository accountRepository,
                              CustomerRepository customerRepository,
                              TransactionRepository transactionRepository,
                              AccountNumberGenerator accountNumberGenerator) {
        this.accountRepository = accountRepository;
        this.customerRepository = customerRepository;
        this.transactionRepository = transactionRepository;
        this.accountNumberGenerator = accountNumberGenerator;
    }

    @Override
    @Transactional
    public AccountResponse createAccount(String userEmail, CreateAccountRequest request) {
        Customer customer = customerRepository.findByUserEmailIgnoreCase(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Customer profile not found for user"));

        Class<? extends Account> targetClass = request.accountType() == AccountType.SAVINGS
                ? SavingsAccount.class
                : CurrentAccount.class;

        if (accountRepository.existsActiveAccountOfType(customer.getId(), targetClass, AccountStatus.ACTIVE)) {
            throw new DuplicateResourceException(
                    "Customer already holds an active " + request.accountType() + " account");
        }

        String accountNumber = accountNumberGenerator.generateUniqueAccountNumber();
        Account account = instantiateAccount(request.accountType(), accountNumber, customer, request.initialDeposit());
        Account saved = accountRepository.save(account);

        // Record opening deposit in the audit ledger when initialDeposit > 0
        if (saved.getBalance().compareTo(BigDecimal.ZERO) > 0) {
            Transaction openingTx = new Transaction(
                    generateRef("TXN"),
                    saved,
                    null,
                    null,
                    TransactionType.DEPOSIT,
                    saved.getBalance(),
                    saved.getBalance(),
                    TransactionStatus.COMPLETED,
                    "Opening account deposit"
            );
            transactionRepository.save(openingTx);
        }

        return AccountResponse.from(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<AccountResponse> getMyAccounts(String userEmail) {
        Customer customer = customerRepository.findByUserEmailIgnoreCase(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Customer profile not found for user"));
        return accountRepository.findByCustomerIdOrderByCreatedAtDesc(customer.getId())
                .stream()
                .map(AccountResponse::from)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public AccountResponse getAccountDetails(String userEmail, String accountNumber, boolean isAdmin) {
        Account account = accountRepository.findByAccountNumber(accountNumber.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Account not found: " + accountNumber));
        verifyOwnershipOrAdmin(account, userEmail, isAdmin);
        return AccountResponse.from(account);
    }

    @Override
    @Transactional
    public AccountResponse closeAccount(String userEmail, String accountNumber, boolean isAdmin) {
        Account account = accountRepository.findByAccountNumberForUpdate(accountNumber.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Account not found: " + accountNumber));
        verifyOwnershipOrAdmin(account, userEmail, isAdmin);
        account.close();
        Account saved = accountRepository.save(account);
        return AccountResponse.from(saved);
    }

    private Account instantiateAccount(AccountType type, String accountNumber, Customer customer, BigDecimal initialDeposit) {
        return switch (type) {
            case SAVINGS -> new SavingsAccount(
                    accountNumber,
                    customer,
                    initialDeposit,
                    SavingsAccount.DEFAULT_MINIMUM_BALANCE,
                    SavingsAccount.DEFAULT_INTEREST_RATE
            );
            case CURRENT -> new CurrentAccount(
                    accountNumber,
                    customer,
                    initialDeposit,
                    CurrentAccount.DEFAULT_OVERDRAFT_LIMIT
            );
        };
    }

    private void verifyOwnershipOrAdmin(Account account, String userEmail, boolean isAdmin) {
        if (!isAdmin && !account.getCustomer().getUser().getEmail().equalsIgnoreCase(userEmail)) {
            throw new UnauthorizedAccessException("You are not authorized to access account " + account.getAccountNumber());
        }
    }

    private String generateRef(String prefix) {
        return prefix + "-" + UUID.randomUUID().toString().replace("-", "").substring(0, 16).toUpperCase();
    }
}
