package com.bankcore.repository;

import com.bankcore.entity.Transaction;
import com.bankcore.entity.TransactionType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

import java.math.BigDecimal;
import java.util.Optional;

public interface TransactionRepository extends JpaRepository<Transaction, Long>, JpaSpecificationExecutor<Transaction> {

    Optional<Transaction> findByAccountIdAndIdempotencyKeyAndType(
            Long accountId,
            String idempotencyKey,
            TransactionType type
    );

    @Query("SELECT COALESCE(SUM(t.amount), 0) FROM Transaction t WHERE t.status = com.bankcore.entity.TransactionStatus.COMPLETED")
    BigDecimal sumCompletedVolume();
}
