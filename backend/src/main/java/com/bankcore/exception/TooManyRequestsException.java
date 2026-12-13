package com.bankcore.exception;

import org.springframework.http.HttpStatus;

/**
 * Returned when too many failed login attempts occur inside the lock window.
 * Keeping this as a domain exception lets GlobalExceptionHandler produce a
 * consistent JSON error and the correct HTTP 429 status.
 */
public class TooManyRequestsException extends BankCoreException {
    public TooManyRequestsException(String message) {
        super(message, HttpStatus.TOO_MANY_REQUESTS);
    }
}
