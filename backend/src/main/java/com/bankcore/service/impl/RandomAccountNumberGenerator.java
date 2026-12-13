package com.bankcore.service.impl;

import com.bankcore.repository.AccountRepository;
import com.bankcore.service.AccountNumberGenerator;
import org.springframework.stereotype.Component;

import java.security.SecureRandom;

/**
 * Generates collision-checked 12-character bank account numbers (e.g., BC4829104752).
 */
@Component
public class RandomAccountNumberGenerator implements AccountNumberGenerator {

    private static final String PREFIX = "BC";
    private static final SecureRandom RANDOM = new SecureRandom();
    private final AccountRepository accountRepository;

    public RandomAccountNumberGenerator(AccountRepository accountRepository) {
        this.accountRepository = accountRepository;
    }

    @Override
    public String generateUniqueAccountNumber() {
        for (int attempt = 0; attempt < 25; attempt++) {
            long number = 1_000_000_000L + (Math.abs(RANDOM.nextLong()) % 9_000_000_000L);
            String candidate = PREFIX + number;
            if (!accountRepository.existsByAccountNumber(candidate)) {
                return candidate;
            }
        }
        throw new IllegalStateException("Unable to generate a unique account number after multiple attempts");
    }
}
