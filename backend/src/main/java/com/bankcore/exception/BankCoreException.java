package com.bankcore.exception;

import org.springframework.http.HttpStatus;

/**
 * Abstraction: Common base exception for all BankCore domain errors.
 * Every domain exception carries an appropriate HTTP status code so the
 * centralized GlobalExceptionHandler can map it uniformly without if/else chains.
 */
public abstract class BankCoreException extends RuntimeException {

    private final HttpStatus status;

    protected BankCoreException(String message, HttpStatus status) {
        super(message);
        this.status = status;
    }

    public HttpStatus getStatus() {
        return status;
    }
}
