package com.bankcore.exception;

import org.springframework.http.HttpStatus;

public class DuplicateResourceException extends BankCoreException {
    public DuplicateResourceException(String message) {
        super(message, HttpStatus.CONFLICT);
    }
}
