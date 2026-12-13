package com.bankcore.repository;

import com.bankcore.entity.Customer;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface CustomerRepository extends JpaRepository<Customer, Long> {

    Optional<Customer> findByUserEmailIgnoreCase(String email);

    Optional<Customer> findByUserId(Long userId);

    boolean existsByPhone(String phone);

    boolean existsByPhoneAndIdNot(String phone, Long id);

    @Query(value = """
            SELECT c FROM Customer c
            JOIN FETCH c.user u
            WHERE (:query IS NULL OR :query = ''
                OR LOWER(c.fullName) LIKE LOWER(CONCAT('%', :query, '%'))
                OR LOWER(c.customerCode) LIKE LOWER(CONCAT('%', :query, '%'))
                OR LOWER(u.email) LIKE LOWER(CONCAT('%', :query, '%'))
                OR LOWER(c.phone) LIKE LOWER(CONCAT('%', :query, '%')))
            """,
            countQuery = """
            SELECT COUNT(c) FROM Customer c
            JOIN c.user u
            WHERE (:query IS NULL OR :query = ''
                OR LOWER(c.fullName) LIKE LOWER(CONCAT('%', :query, '%'))
                OR LOWER(c.customerCode) LIKE LOWER(CONCAT('%', :query, '%'))
                OR LOWER(u.email) LIKE LOWER(CONCAT('%', :query, '%'))
                OR LOWER(c.phone) LIKE LOWER(CONCAT('%', :query, '%')))
            """)
    Page<Customer> searchCustomers(@Param("query") String query, Pageable pageable);
}
