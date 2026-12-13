# BankCore MySQL Database Schema (Phase 3)

BankCore uses **Flyway** (`backend/src/main/resources/db/migration/`) to manage database schema versions cleanly and deterministically. Hibernate runs in `ddl-auto: validate` mode so the Java entities must match the SQL schema strictly.

---

## Entity-Relationship Diagram

```mermaid
erDiagram
    ROLES ||--o{ USER_ROLES : "assigned to"
    USERS ||--o{ USER_ROLES : "has"
    USERS ||--|| CUSTOMERS : "owns profile"
    CUSTOMERS ||--o{ ACCOUNTS : "holds"
    ACCOUNTS ||--o{ TRANSACTIONS : "primary account"
    ACCOUNTS ||--o{ TRANSACTIONS : "counterparty account"

    ROLES {
        bigint id PK
        varchar name UK
    }
    USERS {
        bigint id PK
        varchar email UK
        varchar password_hash
        boolean enabled
        bigint token_version
        timestamp created_at
    }
    CUSTOMERS {
        bigint id PK
        bigint user_id FK
        varchar customer_code UK
        varchar full_name
        varchar phone UK
        varchar address
    }
    ACCOUNTS {
        bigint id PK
        varchar account_number UK
        bigint customer_id FK
        varchar account_type
        decimal balance
        decimal minimum_balance
        decimal overdraft_limit
        decimal interest_rate
        varchar status
        bigint version
    }
    TRANSACTIONS {
        bigint id PK
        varchar transaction_ref UK
        bigint account_id FK
        bigint counterparty_account_id FK
        varchar idempotency_key
        varchar type
        decimal amount
        decimal balance_after
        varchar status
        varchar description
        timestamp created_at
    }
```

---

## Design Decisions

1. **Exact Financial Precision (`DECIMAL(19, 4)`)**: All currency columns (`balance`, `minimum_balance`, `overdraft_limit`, `amount`, `balance_after`) use fixed-point `DECIMAL(19, 4)` paired with `java.math.BigDecimal`—never `FLOAT` or `DOUBLE`.
2. **Single-Table Inheritance for Accounts (`account_type`)**: `accounts` stores `SAVINGS` and `CURRENT` accounts in one table with discriminator `account_type`, allowing atomic foreign-key links from `transactions` and fast balance lookups.
3. **Database-Level Idempotency (`uq_transactions_idempotency`)**: A unique constraint on `(account_id, idempotency_key, type)` blocks duplicate network/retry transfers even under concurrent requests.
4. **Concurrency Safety (`version` + Row Locking)**: `accounts.version` supports optimistic locking, and transfers acquire `PESSIMISTIC_WRITE` row locks ordered by account id to avoid deadlocks.
5. **Audit Integrity**: Closed accounts keep `status = 'CLOSED'` and `closed_at` rather than being deleted, preserving foreign-key integrity in `transactions`.
6. **JWT Revocation (`users.token_version`)**: Every JWT embeds the user's token version. Logout and password changes increment this column, immediately invalidating older tokens without a server-side session table.

---

## Migration History

| Version | File | Purpose |
| :--- | :--- | :--- |
| V1 | `V1__init_schema.sql` | Roles, users, customers, accounts, transactions, indexes, constraints |
| V2 | `V2__seed_roles.sql` | Seeds `ROLE_CUSTOMER` and `ROLE_ADMIN` |
| V3 | `V3__add_token_version.sql` | Adds `users.token_version` for server-side JWT revocation |

---

## Applying Locally on MySQL 8.x

1. Install MySQL 8.x Community Server (or run MySQL via your local installer) and ensure the `MySQL80` service is running.
2. Execute `docs/MYSQL_SETUP.sql` using MySQL Workbench or the MySQL CLI (updating `'your_strong_local_password'` first).
3. Copy `.env.example` to `.env` and set `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD`.
4. Start the Spring Boot backend—Flyway automatically runs `V1__init_schema.sql`, `V2__seed_roles.sql`, and `V3__add_token_version.sql`.
