package com.bankcore.entity;

/**
 * Supported concrete bank account types mapped via JPA single-table inheritance.
 */
public enum AccountType {
    SAVINGS,
    CURRENT
}
