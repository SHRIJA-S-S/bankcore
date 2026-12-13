package com.bankcore.dto.response;

import com.bankcore.entity.Customer;

import java.time.Instant;

public record CustomerProfileResponse(
        Long id,
        String customerCode,
        String fullName,
        String email,
        String phone,
        String address,
        Instant createdAt
) {
    public static CustomerProfileResponse from(Customer customer) {
        return new CustomerProfileResponse(
                customer.getId(),
                customer.getCustomerCode(),
                customer.getFullName(),
                customer.getUser().getEmail(),
                customer.getPhone(),
                customer.getAddress(),
                customer.getCreatedAt()
        );
    }
}
