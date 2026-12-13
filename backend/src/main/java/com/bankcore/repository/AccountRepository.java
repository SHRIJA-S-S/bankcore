package com.bankcore.repository;

import com.bankcore.entity.Account;
import com.bankcore.entity.AccountStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface AccountRepository extends JpaRepository<Account, Long> {

    Optional<Account> findByAccountNumber(String accountNumber);

    boolean existsByAccountNumber(String accountNumber);

    List<Account> findByCustomerIdOrderByCreatedAtDesc(Long customerId);

    /**
     * Acquires a pessimistic database row lock (SELECT ... FOR UPDATE) for deposits,
     * withdrawals, and transfers so simultaneous transactions remain strictly serialized.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT a FROM Account a JOIN FETCH a.customer c JOIN FETCH c.user WHERE a.accountNumber = :accountNumber")
    Optional<Account> findByAccountNumberForUpdate(@Param("accountNumber") String accountNumber);

    @Query("""
            SELECT COUNT(a) > 0 FROM Account a
            WHERE a.customer.id = :customerId
              AND TYPE(a) = :accountClass
              AND a.status = :status
            """)
    boolean existsActiveAccountOfType(
            @Param("customerId") Long customerId,
            @Param("accountClass") Class<? extends Account> accountClass,
            @Param("status") AccountStatus status);

    long countByStatus(AccountStatus status);

    @Query("SELECT COALESCE(SUM(a.balance), 0) FROM Account a WHERE a.status = :status")
    BigDecimal sumBalanceByStatus(@Param("status") AccountStatus status);

    @Query(value = """
            SELECT a FROM Account a
            JOIN FETCH a.customer c
            WHERE (:status IS NULL OR a.status = :status)
              AND (:query IS NULL OR :query = ''
                OR LOWER(a.accountNumber) LIKE LOWER(CONCAT('%', :query, '%'))
                OR LOWER(c.fullName) LIKE LOWER(CONCAT('%', :query, '%'))
                OR LOWER(c.customerCode) LIKE LOWER(CONCAT('%', :query, '%')))
            """,
            countQuery = """
            SELECT COUNT(a) FROM Account a
            JOIN a.customer c
            WHERE (:status IS NULL OR a.status = :status)
              AND (:query IS NULL OR :query = ''
                OR LOWER(a.accountNumber) LIKE LOWER(CONCAT('%', :query, '%'))
                OR LOWER(c.fullName) LIKE LOWER(CONCAT('%', :query, '%'))
                OR LOWER(c.customerCode) LIKE LOWER(CONCAT('%', :query, '%')))
            """)
    Page<Account> searchAccounts(@Param("status") AccountStatus status,
                                 @Param("query") String query,
                                 Pageable pageable);
}
