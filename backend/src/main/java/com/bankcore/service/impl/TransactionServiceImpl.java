package com.bankcore.service.impl;

import com.bankcore.dto.request.DepositRequest;
import com.bankcore.dto.request.TransferRequest;
import com.bankcore.dto.request.WithdrawRequest;
import com.bankcore.dto.response.PagedResponse;
import com.bankcore.dto.response.TransactionResponse;
import com.bankcore.dto.response.TransferResponse;
import com.bankcore.entity.Account;
import com.bankcore.entity.Transaction;
import com.bankcore.entity.TransactionStatus;
import com.bankcore.entity.TransactionType;
import com.bankcore.exception.InvalidTransactionException;
import com.bankcore.exception.ResourceNotFoundException;
import com.bankcore.exception.UnauthorizedAccessException;
import com.bankcore.repository.AccountRepository;
import com.bankcore.repository.TransactionRepository;
import com.bankcore.service.TransactionService;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class TransactionServiceImpl implements TransactionService {

    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;

    public TransactionServiceImpl(AccountRepository accountRepository,
                                  TransactionRepository transactionRepository) {
        this.accountRepository = accountRepository;
        this.transactionRepository = transactionRepository;
    }

    @Override
    @Transactional
    public TransactionResponse deposit(String userEmail, DepositRequest request, String idempotencyKey) {
        String acctNum = request.accountNumber().trim();
        Account account = accountRepository.findByAccountNumberForUpdate(acctNum)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found: " + acctNum));
        verifyOwnership(account, userEmail);

        String cleanKey = normalizeKey(idempotencyKey);
        if (cleanKey != null) {
            Optional<Transaction> existing = transactionRepository.findByAccountIdAndIdempotencyKeyAndType(
                    account.getId(), cleanKey, TransactionType.DEPOSIT);
            if (existing.isPresent()) {
                return TransactionResponse.from(existing.get());
            }
        }

        BigDecimal newBalance = account.deposit(request.amount());
        accountRepository.save(account);

        String desc = (request.description() != null && !request.description().isBlank())
                ? request.description().trim()
                : "Cash/Online deposit";

        Transaction tx = new Transaction(
                generateRef("DEP"),
                account,
                null,
                cleanKey,
                TransactionType.DEPOSIT,
                request.amount(),
                newBalance,
                TransactionStatus.COMPLETED,
                desc
        );
        return TransactionResponse.from(transactionRepository.save(tx));
    }

    @Override
    @Transactional
    public TransactionResponse withdraw(String userEmail, WithdrawRequest request, String idempotencyKey) {
        String acctNum = request.accountNumber().trim();
        Account account = accountRepository.findByAccountNumberForUpdate(acctNum)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found: " + acctNum));
        verifyOwnership(account, userEmail);

        String cleanKey = normalizeKey(idempotencyKey);
        if (cleanKey != null) {
            Optional<Transaction> existing = transactionRepository.findByAccountIdAndIdempotencyKeyAndType(
                    account.getId(), cleanKey, TransactionType.WITHDRAWAL);
            if (existing.isPresent()) {
                return TransactionResponse.from(existing.get());
            }
        }

        // Runtime polymorphism: invokes SavingsAccount or CurrentAccount withdrawal validation
        BigDecimal newBalance = account.withdraw(request.amount());
        accountRepository.save(account);

        String desc = (request.description() != null && !request.description().isBlank())
                ? request.description().trim()
                : "Cash/Online withdrawal";

        Transaction tx = new Transaction(
                generateRef("WDR"),
                account,
                null,
                cleanKey,
                TransactionType.WITHDRAWAL,
                request.amount(),
                newBalance,
                TransactionStatus.COMPLETED,
                desc
        );
        return TransactionResponse.from(transactionRepository.save(tx));
    }

    /**
     * Atomic money transfer with:
     * 1. Self-transfer rejection
     * 2. Deterministic account locking order (prevents deadlocks under simultaneous transfers)
     * 3. Idempotency-Key deduplication (prevents double-submit charges)
     * 4. Polymorphic sender balance/overdraft verification + receiver active check
     */
    @Override
    @Transactional
    public TransferResponse transfer(String userEmail, TransferRequest request, String idempotencyKey) {
        String fromNum = request.fromAccountNumber().trim();
        String toNum = request.toAccountNumber().trim();

        if (fromNum.equalsIgnoreCase(toNum)) {
            throw new InvalidTransactionException("Sender and receiver account numbers cannot be the same");
        }

        // Deterministic lock order prevents deadlocks when A->B and B->A run concurrently
        Account first;
        Account second;
        if (fromNum.compareTo(toNum) < 0) {
            first = lockAccount(fromNum, "Sender account not found: " + fromNum);
            second = lockAccount(toNum, "Receiver account not found: " + toNum);
        } else {
            second = lockAccount(toNum, "Receiver account not found: " + toNum);
            first = lockAccount(fromNum, "Sender account not found: " + fromNum);
        }

        Account sender = first.getAccountNumber().equals(fromNum) ? first : second;
        Account receiver = first.getAccountNumber().equals(toNum) ? first : second;

        verifyOwnership(sender, userEmail);

        String cleanKey = normalizeKey(idempotencyKey);
        if (cleanKey != null) {
            Optional<Transaction> existingDebit = transactionRepository.findByAccountIdAndIdempotencyKeyAndType(
                    sender.getId(), cleanKey, TransactionType.TRANSFER_OUT);
            if (existingDebit.isPresent()) {
                Transaction prev = existingDebit.get();
                return new TransferResponse(
                        prev.getTransactionRef(),
                        sender.getAccountNumber(),
                        receiver.getAccountNumber(),
                        prev.getAmount().setScale(2, RoundingMode.HALF_EVEN),
                        prev.getBalanceAfter().setScale(2, RoundingMode.HALF_EVEN),
                        prev.getStatus().name(),
                        prev.getCreatedAt()
                );
            }
        }

        BigDecimal senderNewBalance = sender.withdraw(request.amount());
        BigDecimal receiverNewBalance = receiver.deposit(request.amount());

        accountRepository.save(sender);
        accountRepository.save(receiver);

        String baseRef = UUID.randomUUID().toString().replace("-", "").substring(0, 14).toUpperCase();
        String note = (request.description() != null && !request.description().isBlank())
                ? request.description().trim()
                : "Funds transfer";

        Transaction debitTx = new Transaction(
                "TRF-" + baseRef + "-DR",
                sender,
                receiver,
                cleanKey,
                TransactionType.TRANSFER_OUT,
                request.amount(),
                senderNewBalance,
                TransactionStatus.COMPLETED,
                note + " to " + receiver.getAccountNumber()
        );

        Transaction creditTx = new Transaction(
                "TRF-" + baseRef + "-CR",
                receiver,
                sender,
                cleanKey,
                TransactionType.TRANSFER_IN,
                request.amount(),
                receiverNewBalance,
                TransactionStatus.COMPLETED,
                note + " from " + sender.getAccountNumber()
        );

        Transaction savedDebit = transactionRepository.save(debitTx);
        transactionRepository.save(creditTx);

        return new TransferResponse(
                savedDebit.getTransactionRef(),
                sender.getAccountNumber(),
                receiver.getAccountNumber(),
                savedDebit.getAmount().setScale(2, RoundingMode.HALF_EVEN),
                savedDebit.getBalanceAfter().setScale(2, RoundingMode.HALF_EVEN),
                savedDebit.getStatus().name(),
                savedDebit.getCreatedAt()
        );
    }

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<TransactionResponse> getAccountTransactions(
            String userEmail,
            String accountNumber,
            boolean isAdmin,
            TransactionType type,
            Instant startDate,
            Instant endDate,
            String search,
            int page,
            int size) {

        Account account = accountRepository.findByAccountNumber(accountNumber.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Account not found: " + accountNumber));
        if (!isAdmin) {
            verifyOwnership(account, userEmail);
        }

        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 100);
        Pageable pageable = PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.DESC, "createdAt", "id"));

        Specification<Transaction> spec = (root, query, cb) -> {
            if (query != null && query.getResultType() != Long.class && query.getResultType() != long.class) {
                root.fetch("account", JoinType.INNER);
                root.fetch("counterpartyAccount", JoinType.LEFT);
            }
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.equal(root.get("account").get("id"), account.getId()));

            if (type != null) {
                predicates.add(cb.equal(root.get("type"), type));
            }
            if (startDate != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("createdAt"), startDate));
            }
            if (endDate != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("createdAt"), endDate));
            }
            if (search != null && !search.isBlank()) {
                String pattern = "%" + search.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("transactionRef")), pattern),
                        cb.like(cb.lower(root.get("description")), pattern)
                ));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Page<Transaction> resultPage = transactionRepository.findAll(spec, pageable);
        return PagedResponse.from(resultPage, TransactionResponse::from);
    }

    private Account lockAccount(String accountNumber, String notFoundMessage) {
        return accountRepository.findByAccountNumberForUpdate(accountNumber)
                .orElseThrow(() -> new ResourceNotFoundException(notFoundMessage));
    }

    private void verifyOwnership(Account account, String userEmail) {
        if (!account.getCustomer().getUser().getEmail().equalsIgnoreCase(userEmail)) {
            throw new UnauthorizedAccessException(
                    "You do not have permission to transact on account " + account.getAccountNumber());
        }
    }

    private String normalizeKey(String key) {
        return (key != null && !key.isBlank()) ? key.trim() : null;
    }

    private String generateRef(String prefix) {
        return prefix + "-" + UUID.randomUUID().toString().replace("-", "").substring(0, 16).toUpperCase();
    }
}
