package com.bankcore.exception;

import org.springframework.http.HttpStatus;

public class AccountClosedException extends BankCoreException {
    public AccountClosedException(String message) {
        super(message, HttpStatus.CONFLICT);
    }
}
