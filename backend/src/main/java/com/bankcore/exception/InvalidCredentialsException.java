package com.bankcore.exception;

import org.springframework.http.HttpStatus;

public class InvalidCredentialsException extends BankCoreException {
    public InvalidCredentialsException(String message) {
        super(message, HttpStatus.UNAUTHORIZED);
    }
}
