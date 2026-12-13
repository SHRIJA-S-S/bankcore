package com.bankcore.service;

/**
 * Abstraction: Hides account number generation strategy behind an interface
 * so formats can evolve without modifying AccountServiceImpl.
 */
public interface AccountNumberGenerator {
    String generateUniqueAccountNumber();
}
