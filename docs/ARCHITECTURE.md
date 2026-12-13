# BankCore Full-Stack Architecture & Design (Phase 1)

## 1. Overview
**BankCore** is an educational full-stack Bank Management System built with **Java 17 / Spring Boot**, **MySQL**, and **React + TypeScript**. It demonstrates core Java Object-Oriented Programming principles inside a layered, transaction-safe backend connected to an institutional-grade banking UI.

---

## 2. Monorepo Layout

```text
bankcore/
├── backend/         # Spring Boot 3 (Java 17, Maven, Spring Data JPA, Spring Security, Validation)
├── frontend/        # React + TypeScript + Vite + Tailwind CSS + Lucide Icons
├── docs/            # Architecture, database schema, and API documentation
├── legacy-console/  # Preserved Milestone 1 Core Java console setup
├── .env.example     # Environment variable template (no real secrets)
├── .gitignore
└── README.md
```

---

## 3. Backend Layered Architecture

1. **Controller Layer (`controller/`)**: REST endpoints (`/api/auth`, `/api/accounts`, `/api/transactions`, `/api/customers`, `/api/admin`) handling HTTP requests, `@Valid` DTO binding, and status codes—no business logic.
2. **Service Layer (`service/`)**: `@Transactional` business rules, `BigDecimal` financial math, idempotency verification, and OOP polymorphic dispatch.
3. **Repository Layer (`repository/`)**: Spring Data JPA interfaces with parameterized queries and pessimistic row locks (`PESSIMISTIC_WRITE`) for concurrent transfers.
4. **Entity Layer (`entity/`)**: JPA entities (`User`, `Role`, `Customer`, `Account`, `SavingsAccount`, `CurrentAccount`, `Transaction`).
5. **DTO Layer (`dto/request`, `dto/response`)**: Explicit API contracts preventing entity over-exposure.
6. **Security Layer (`security/`)**: BCrypt password hashing, JWT authentication filter, RBAC (`ROLE_CUSTOMER`, `ROLE_ADMIN`), ownership verification.
7. **Exception Layer (`exception/`)**: `@RestControllerAdvice` global exception handler mapping domain errors to clean JSON responses.
8. **Configuration Layer (`config/`)**: Security, CORS, and controlled demo data seeding.

---

## 4. Object-Oriented Programming Design

- **Encapsulation**: Private entity fields; balance changes occur only via controlled domain methods (`credit`, `debit`, `close`) with validation.
- **Inheritance**: Abstract `Account` base entity extended by `SavingsAccount` and `CurrentAccount`.
- **Polymorphism**: Account-specific withdrawal limits and rules (`validateWithdrawal`, `getAvailableWithdrawalLimit`) resolved at runtime.
- **Abstraction**: Abstract `Account` contracts + Service interfaces (`AccountService`, `TransactionService`).

---

## 5. MySQL Schema Summary (Phase 3 Target)

- `roles` (`id`, `name`)
- `users` (`id`, `email`, `password_hash`, `enabled`, `created_at`)
- `user_roles` (`user_id`, `role_id`)
- `customers` (`id`, `user_id`, `customer_code`, `full_name`, `phone`, `address`, `created_at`, `updated_at`)
- `accounts` (`id`, `account_number`, `customer_id`, `account_type`, `balance DECIMAL(19,4)`, `minimum_balance`, `overdraft_limit`, `interest_rate`, `status`, `version`, `created_at`, `closed_at`)
- `transactions` (`id`, `transaction_ref`, `account_id`, `counterparty_account_id`, `idempotency_key`, `type`, `amount DECIMAL(19,4)`, `balance_after DECIMAL(19,4)`, `status`, `description`, `created_at`)

---

## 6. UI/UX Design Direction

- **Palette**: Off-white canvas (`#F8FAFC`), crisp white panels (`#FFFFFF`), hairline borders (`#E2E8F0`), deep navy primary (`#0F2942`), restrained semantic accents (`#15803D` credit/active, `#B91C1C` debit/error, `#B45309` warning).
- **Typography**: Clean sans-serif with `tabular-nums` for aligned currency columns.
- **Strict Rules**: No gradients, no glassmorphism, no decorative shapes, no emojis, no fake charts, no non-functional buttons.
