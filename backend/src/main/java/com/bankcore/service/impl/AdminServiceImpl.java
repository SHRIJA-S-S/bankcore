package com.bankcore.service.impl;

import com.bankcore.dto.response.AccountResponse;
import com.bankcore.dto.response.AdminOverviewResponse;
import com.bankcore.dto.response.CustomerProfileResponse;
import com.bankcore.dto.response.PagedResponse;
import com.bankcore.dto.response.TransactionResponse;
import com.bankcore.entity.Account;
import com.bankcore.entity.AccountStatus;
import com.bankcore.entity.Transaction;
import com.bankcore.entity.TransactionType;
import com.bankcore.exception.ResourceNotFoundException;
import com.bankcore.repository.AccountRepository;
import com.bankcore.repository.CustomerRepository;
import com.bankcore.repository.TransactionRepository;
import com.bankcore.service.AdminService;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;

@Service
public class AdminServiceImpl implements AdminService {

    private final CustomerRepository customerRepository;
    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;

    public AdminServiceImpl(CustomerRepository customerRepository,
                            AccountRepository accountRepository,
                            TransactionRepository transactionRepository) {
        this.customerRepository = customerRepository;
        this.accountRepository = accountRepository;
        this.transactionRepository = transactionRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public AdminOverviewResponse getOverview() {
        long totalCustomers = customerRepository.count();
        long activeAccounts = accountRepository.countByStatus(AccountStatus.ACTIVE);
        long closedAccounts = accountRepository.countByStatus(AccountStatus.CLOSED);
        long totalAccounts = activeAccounts + closedAccounts;
        BigDecimal totalActiveBalance = accountRepository.sumBalanceByStatus(AccountStatus.ACTIVE)
                .setScale(2, RoundingMode.HALF_EVEN);
        long totalTransactions = transactionRepository.count();
        BigDecimal totalVolume = transactionRepository.sumCompletedVolume()
                .setScale(2, RoundingMode.HALF_EVEN);

        return new AdminOverviewResponse(
                totalCustomers,
                totalAccounts,
                activeAccounts,
                closedAccounts,
                totalActiveBalance,
                totalTransactions,
                totalVolume
        );
    }

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<CustomerProfileResponse> searchCustomers(String query, int page, int size) {
        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100),
                Sort.by(Sort.Direction.DESC, "createdAt"));
        return PagedResponse.from(customerRepository.searchCustomers(query, pageable), CustomerProfileResponse::from);
    }

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<AccountResponse> searchAccounts(AccountStatus status, String query, int page, int size) {
        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100),
                Sort.by(Sort.Direction.DESC, "createdAt"));
        return PagedResponse.from(accountRepository.searchAccounts(status, query, pageable), AccountResponse::from);
    }

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<TransactionResponse> searchTransactions(TransactionType type, String search, int page, int size) {
        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100),
                Sort.by(Sort.Direction.DESC, "createdAt", "id"));

        Specification<Transaction> spec = (root, query, cb) -> {
            if (query != null && query.getResultType() != Long.class && query.getResultType() != long.class) {
                root.fetch("account", JoinType.INNER);
                root.fetch("counterpartyAccount", JoinType.LEFT);
            }
            List<Predicate> predicates = new ArrayList<>();
            if (type != null) {
                predicates.add(cb.equal(root.get("type"), type));
            }
            if (search != null && !search.isBlank()) {
                String pattern = "%" + search.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("transactionRef")), pattern),
                        cb.like(cb.lower(root.get("description")), pattern),
                        cb.like(cb.lower(root.get("account").get("accountNumber")), pattern)
                ));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };

        return PagedResponse.from(transactionRepository.findAll(spec, pageable), TransactionResponse::from);
    }

    @Override
    @Transactional
    public AccountResponse closeAccountByAdmin(String accountNumber) {
        Account account = accountRepository.findByAccountNumberForUpdate(accountNumber.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Account not found: " + accountNumber));
        account.close();
        return AccountResponse.from(accountRepository.save(account));
    }
}
