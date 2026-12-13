# BankCore Full-Stack Architecture & Design

## 1. Overview
**BankCore** is an educational full-stack Bank Management System built with **Java 17 / Spring Boot**, **MySQL**, and **React + TypeScript**. It demonstrates core Java Object-Oriented Programming principles inside a layered, transaction-safe backend connected to an institutional-grade banking UI.

---

## 2. Monorepo Layout

```text
bankcore/
├── backend/         # Spring Boot 4 (Java 17, Maven, Spring Data JPA, Spring Security, Validation)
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
6. **Security Layer (`security/`)**: BCrypt(12) password hashing, stateless JWT authentication (`Authorization: Bearer`), `BankCoreUserPrincipal` with database-backed token version, login brute-force guard, RBAC (`ROLE_CUSTOMER`, `ROLE_ADMIN`), and ownership verification.
7. **Exception Layer (`exception/`)**: `@RestControllerAdvice` global exception handler mapping domain errors to clean JSON responses, including `401`, `403`, and `429` cases.
8. **Configuration Layer (`config/`)**: Security, CORS, optional administrator bootstrap, and controlled demo data seeding.

---

## 4. Object-Oriented Programming Design

- **Encapsulation**: Private entity fields; balance changes occur only via controlled domain methods (`credit`, `debit`, `close`) with validation.
- **Inheritance**: Abstract `Account` base entity extended by `SavingsAccount` and `CurrentAccount`.
- **Polymorphism**: Account-specific withdrawal limits and rules (`validateWithdrawal`, `getAvailableWithdrawalLimit`) resolved at runtime.
- **Abstraction**: Abstract `Account` contracts + Service interfaces (`AccountService`, `TransactionService`).

---

## 5. Authentication & Authorization (Phase 5)

- **Registration** (`POST /api/auth/register`) creates a `User` + `Customer` and assigns only `ROLE_CUSTOMER`. Passwords are BCrypt-hashed with strength 12.
- **Login** (`POST /api/auth/login`) uses Spring's `AuthenticationManager`; failures return a generic `401` to avoid user enumeration. Five failures lock that email for 15 minutes.
- **JWT** contains the user email, role authorities, expiry, and a token-version claim (`tv`). The `JwtAuthenticationFilter` validates the signature, expiry, enabled status, and the current database token version on every request.
- **Logout / password change** increment `users.token_version`, revoking all older tokens. Password change returns a fresh token so the active session continues.
- **RBAC** is enforced at the URL level (`/api/admin/**` requires `ROLE_ADMIN`) and at the service level for resource ownership.
- **First admin** is created only through optional `BOOTSTRAP_ADMIN_EMAIL` / `BOOTSTRAP_ADMIN_PASSWORD` settings, never through public registration.

See [PHASE_5_AUTHENTICATION.md](PHASE_5_AUTHENTICATION.md) for endpoint examples, security rationale, and test evidence.

---

## 6. MySQL Schema Summary (Current)

- `roles` (`id`, `name`)
- `users` (`id`, `email`, `password_hash`, `enabled`, `token_version`, `created_at`)
- `user_roles` (`user_id`, `role_id`)
- `customers` (`id`, `user_id`, `customer_code`, `full_name`, `phone`, `address`, `created_at`, `updated_at`)
- `accounts` (`id`, `account_number`, `customer_id`, `account_type`, `balance DECIMAL(19,4)`, `minimum_balance`, `overdraft_limit`, `interest_rate`, `status`, `version`, `created_at`, `closed_at`)
- `transactions` (`id`, `transaction_ref`, `account_id`, `counterparty_account_id`, `idempotency_key`, `type`, `amount DECIMAL(19,4)`, `balance_after DECIMAL(19,4)`, `status`, `description`, `created_at`)

---

## 7. UI/UX Design Direction

- **Palette**: Off-white canvas (`#F8FAFC`), crisp white panels (`#FFFFFF`), hairline borders (`#E2E8F0`), deep navy primary (`#0F2942`), restrained semantic accents (`#15803D` credit/active, `#B91C1C` debit/error, `#B45309` warning).
- **Typography**: Clean sans-serif with `tabular-nums` for aligned currency columns.
- **Strict Rules**: No gradients, no glassmorphism, no decorative shapes, no emojis, no fake charts, no non-functional buttons.

---

## 8. Frontend Architecture (Phase 6)

The React app is a typed client of the REST API. It never calculates authoritative balances and never ships fixture banking data.

1. **API layer (`src/api/`)**: a small typed `fetch` wrapper (`client.ts`) with an `ApiError` carrying HTTP status and `fieldErrors`, plus endpoint modules for auth, accounts, transactions, customers, and admin. A `401` clears the stored session and emits an app-wide event, except for sign-in, registration, and password-change calls where a `401` is a form error.
2. **Session layer (`src/context/AuthContext.tsx`, `src/utils/session.ts`)**: the JWT and user summary are stored under `bankcore.session.v1` in `localStorage`. On boot the cached session is validated through `GET /api/auth/me`; network failures keep the cached user, while an explicit `401` destroys the session. Password change replaces the token with the freshly issued one.
3. **Routing (`src/routes/guards.tsx`, `src/App.tsx`)**: public-only, authenticated, customer-only, and admin-only guards wrap nested routes. Administrators are redirected away from customer-only pages and vice versa; `/profile` is shared.
4. **Shared UI (`src/components/ui/`, `src/components/layout/`)**: button, input/select/textarea, card, badge, modal, confirm dialog, tables, skeleton, pagination, stat cards, empty/error states, toast provider, auth layout, and a responsive sidebar shell.
5. **Feature pages (`src/pages/`)**: customer dashboard, accounts, account detail with filters and pagination, transfer with receipt, profile; admin overview, customers, accounts, and ledger.
6. **Data states**: every remote view models loading, error, and empty states explicitly. Mutations surface server validation on the relevant field, show toast feedback, and reload affected views.
7. **Formatting**: `Intl.NumberFormat('en-IN', 'INR')` for currency, shared date/time helpers, and `tabular-nums` in tables and summaries.

Design tokens live in `frontend/tailwind.config.js`; base typography and utilities live in `frontend/src/index.css`.

