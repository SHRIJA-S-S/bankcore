package com.bankcore.exception;

import org.springframework.http.HttpStatus;

public class InvalidTransactionException extends BankCoreException {
    public InvalidTransactionException(String message) {
        super(message, HttpStatus.BAD_REQUEST);
    }
}
