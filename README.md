# BankCore — Full-Stack Bank Management System

BankCore is an educational bank management system built to demonstrate Java OOP in a realistic layered application: **Spring Boot + MySQL REST API**, secure authentication, atomic banking operations, and a **React/TypeScript** customer and administrator workspace.

> **Current status:** Phases 1–6 are complete. The backend, MySQL schema, REST API, authentication/security layer, and the React frontend are implemented. The frontend is wired to the live API with role-aware routing, loading/error/empty states, and no mock banking data.
>
> This is a banking **simulation** for learning. It is not a regulated financial product.

---

## What Works Today

### Authentication and security (Phase 5)
- Customer registration and login with BCrypt-hashed passwords.
- Stateless JWT authentication on protected endpoints.
- Role-based access control: `ROLE_CUSTOMER` and `ROLE_ADMIN`.
- Server-side token revocation on logout and password change.
- Login brute-force protection (5 failures → 15-minute lock).
- Optional, operator-controlled administrator bootstrap.
- Structured `401`, `403`, `409`, and `429` JSON errors.
- Protected routes, ownership checks, validated DTOs, and no secrets in Git.

### Banking backend (Phases 3–4)
- Savings and Current account creation with unique account numbers.
- Deposit, withdrawal, and atomic money transfer.
- `BigDecimal` money handling and `DECIMAL(19,4)` database columns.
- Pessimistic row locking for transfers and idempotency keys for safe retries.
- Transaction history with search, date/type filters, pagination, and empty states (API).
- Profile view/update and linked account listing.
- Admin overview, customer search, account management, and transaction monitoring.
- Flyway-controlled schema and role seeding.

### Frontend (Phase 6)
- React 18 + TypeScript + Vite + Tailwind CSS + Lucide, typed against the real API contracts.
- JWT session persisted locally, validated through `GET /api/auth/me` on boot, and cleared on `401`.
- Customer workspace: dashboard, account list and detail, deposit/withdraw, account closure, transfers with receipt, transaction search/type/date filters and pagination, profile editing, and password change.
- Administrator workspace: portfolio overview, customer register, account register with closure, and the full transaction ledger.
- Shared design system, responsive app shell, toast feedback, and explicit loading, error, and empty states.
- Role-aware route guards keep customer and administrator workspaces separate.

---

## Technology Stack

| Layer | Technology |
| :--- | :--- |
| Backend | Java 17, Spring Boot 4.0.10, Spring Web MVC, Spring Data JPA, Spring Security, Jakarta Validation |
| Database | MySQL 8.x, Flyway migrations, H2 (tests, MySQL compatibility mode) |
| Authentication | BCrypt (strength 12), JWT via `jjwt` 0.12.6, stateless security filter chain |
| Build | Maven Wrapper (`mvnw`) |
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, React Router, Lucide icons |
| Tooling | Git/GitHub, Postman, VS Code / IntelliJ IDEA |

Spring Boot 4 uses **Jackson 3** (`tools.jackson`). Security handlers import `tools.jackson.databind.json.JsonMapper`, not the Jackson 2 package.

---

## Architecture

```text
bankcore/
├── backend/                  # Spring Boot REST API
│   └── src/main/java/com/bankcore/
│       ├── config/           # Security, CORS, admin bootstrap
│       ├── controller/       # HTTP endpoints only
│       ├── dto/request/      # Validated inbound contracts
│       ├── dto/response/     # Outbound API contracts
│       ├── entity/           # JPA entities and account hierarchy
│       ├── exception/        # Domain exceptions + global handler
│       ├── repository/       # Spring Data JPA repositories
│       ├── security/         # JWT, principal, lockout, 401/403 handlers
│       └── service/          # Business rules and transactions
├── frontend/                 # React + TypeScript + Vite banking workspace
│   └── src/
│       ├── api/              # Typed fetch client and endpoint modules
│       ├── components/       # UI primitives, layout shell, banking widgets
│       ├── context/          # Authentication session and toast providers
│       ├── hooks/            # Request, debounce, and document-title hooks
│       ├── pages/            # Auth, customer, and admin route pages
│       ├── routes/           # Role-aware route guards
│       ├── types/            # API contract types
│       └── utils/            # Formatting, class names, session storage
├── docs/                     # Architecture, schema, setup, phase notes
├── legacy-console/           # Original Core Java learning milestones
├── .env.example              # Safe environment template
└── README.md
```

The backend follows Controller → Service → Repository → Entity boundaries. Financial calculations live only on the server; the frontend is never trusted for balances or amounts.

### OOP in the backend
- **Encapsulation:** private entity fields, controlled `deposit`/`withdraw`/`close` methods, BCrypt hashes never exposed.
- **Inheritance:** abstract `Account` → `SavingsAccount` / `CurrentAccount`.
- **Polymorphism:** account-specific withdrawal rules resolved at runtime.
- **Abstraction:** abstract account contract and service interfaces.

---

## Quick Start

### 1. Prerequisites
- JDK 17
- MySQL 8.x
- Node.js 18+
- No global Maven needed; the wrapper is included.

Verify Java:

```powershell
java -version
```

### 2. Create the MySQL database

Run `docs/MYSQL_SETUP.sql` as a MySQL administrator after replacing the placeholder password. Then create your local `.env`:

```powershell
Copy-Item .env.example .env
```

Edit `.env` and set at least:

```env
DB_URL=jdbc:mysql://localhost:3306/bankcore_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
DB_USERNAME=bankcore_user
DB_PASSWORD=your_real_local_password
JWT_SECRET=use_a_long_random_secret_at_least_32_characters
CORS_ALLOWED_ORIGINS=http://localhost:5173
```

Spring Boot imports this `.env` automatically as optional configuration. Never commit it.

### 3. Start the backend

```powershell
cd backend
$env:JAVA_HOME='C:\Program Files\Eclipse Adoptium\jdk-17.0.21.10002-hotspot'
.\mvnw.cmd spring-boot:run
```

Flyway applies `V1`, `V2`, and `V3` on first startup. The API starts at `http://localhost:8080`.

Health check:

```bash
curl http://localhost:8080/api/health
```

### 4. Create the first administrator (optional)

Public registration creates **customers only**. To create an admin, set these once in `.env`, start the backend, then remove them:

```env
BOOTSTRAP_ADMIN_EMAIL=admin@bankcore.local
BOOTSTRAP_ADMIN_PASSWORD=UseAStrongAdminPassword123
```

The password must be at least 12 characters. It is stored only as a BCrypt hash.

### 5. Start the frontend

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. The dev server calls the API at `http://localhost:8080/api` by default; override it by creating `frontend/.env` with:

```env
VITE_API_BASE_URL=http://localhost:8080/api
```

Register a customer from the sign-in screen, or sign in with the bootstrap administrator created in step 4. The backend must be running for the workspace to load data.

For a production bundle:

```powershell
npm run build
npm run preview
```

---

## API Summary

### Authentication

| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a customer, return JWT |
| `POST` | `/api/auth/login` | Public | Log in, return JWT |
| `GET` | `/api/auth/me` | Authenticated | Current user summary |
| `POST` | `/api/auth/change-password` | Authenticated | Change password, revoke old tokens, return fresh JWT |
| `POST` | `/api/auth/logout` | Authenticated | Revoke all issued tokens |

### Banking

| Method | Endpoint | Access |
| :--- | :--- | :--- |
| `POST` | `/api/accounts` | Customer |
| `GET` | `/api/accounts` | Customer |
| `GET` | `/api/accounts/{accountNumber}` | Owner or admin |
| `POST` | `/api/accounts/{accountNumber}/close` | Owner or admin |
| `POST` | `/api/transactions/deposit` | Owner |
| `POST` | `/api/transactions/withdraw` | Owner |
| `POST` | `/api/transactions/transfer` | Owner |
| `GET` | `/api/transactions/account/{accountNumber}` | Owner or admin |
| `GET` | `/api/customers/me` | Customer |
| `PUT` | `/api/customers/me` | Customer |
| `GET` | `/api/admin/overview` | Admin |
| `GET` | `/api/admin/customers` | Admin |
| `GET` | `/api/admin/accounts` | Admin |
| `GET` | `/api/admin/transactions` | Admin |
| `POST` | `/api/admin/accounts/{accountNumber}/close` | Admin |

Send the token as:

```http
Authorization: Bearer <jwt>
```

Full authentication details, curl examples, and security rationale are in [docs/PHASE_5_AUTHENTICATION.md](docs/PHASE_5_AUTHENTICATION.md).

---

## Testing

```powershell
cd backend
$env:JAVA_HOME='C:\Program Files\Eclipse Adoptium\jdk-17.0.21.10002-hotspot'
.\mvnw.cmd test
```

Latest recorded run (2026-12-14):

```text
Tests run: 18, Failures: 0, Errors: 0, Skipped: 0
BUILD SUCCESS
```

Coverage includes:

- Registration, duplicate email, weak password, invalid email.
- Login success, wrong password, unknown email.
- JWT validation, tampering, expiry, and token-version revocation.
- Protected route `401` and admin route `403`.
- Password change and logout revocation.
- Login rate limiting.
- Account hierarchy, full banking lifecycle, idempotent transfers, insufficient funds, self-transfer, history filtering, and admin access.

Tests use H2 in MySQL compatibility mode. A live MySQL server was not available in this environment, so the MySQL-specific migration run should be verified locally using the setup steps above.

### Frontend verification

```powershell
cd frontend
npm run build
```

Latest recorded run (2026-12-14): `tsc -b` type-check passed and Vite produced a clean production bundle (1,628 modules; JavaScript 289.50 kB / 81.22 kB gzip, CSS 27.74 kB / 5.85 kB gzip).

Rendered routes were also exercised headlessly against a temporary local fixture API (not part of the repository) because MySQL is unavailable here. All nine application routes passed layout measurements at 390 px, 900 px, and 1440 px with no page overflow or nested scrollers, and interaction checks covered dialogs, form validation, the admin close guard, and the mobile drawer. See [docs/PHASE_6_FRONTEND.md](docs/PHASE_6_FRONTEND.md) for the full verification record.

---

## Security Notes

- Passwords are hashed with BCrypt strength 12; plaintext passwords are never stored.
- JWTs are signed with HMAC-SHA256 using `JWT_SECRET`; the app refuses to start without a 32+ character secret.
- Logout and password changes bump `users.token_version`, immediately invalidating older tokens.
- Admin routes require `ROLE_ADMIN`; public registration cannot create admins.
- Account and transaction operations verify ownership server-side.
- Database queries use Spring Data JPA parameter binding (SQL-injection safe).
- CORS origins are explicit and configurable.
- `.env` and build artifacts are gitignored.

---

## Known Limitations

- No automated frontend unit or browser E2E suite yet; Phase 6 was verified with a production build and headless render smoke tests.
- The end-to-end browser flow against a live MySQL-backed API still needs to be verified locally; this environment has no MySQL server.
- No refresh-token rotation; tokens expire after `JWT_EXPIRATION_MS` (24 hours by default).
- Login lockout is in-memory and per instance; production multi-instance deployments need a shared store.
- Rate limiting is keyed by email, not IP.
- Registration reveals whether an email or phone already exists, to give useful errors.
- The project is an educational simulation, not a production banking system and not claimed to be regulatory compliant.

---

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Database schema](docs/DATABASE_SCHEMA.md)
- [MySQL setup](docs/MYSQL_SETUP.sql)
- [Phase 5 authentication & security](docs/PHASE_5_AUTHENTICATION.md)
- [Phase 6 frontend workspace](docs/PHASE_6_FRONTEND.md)
- [Original learning milestones](docs/PROJECT_STAGES.md)

---

## Roadmap

1. **Phase 6 (complete):** React authentication, customer workspace, and administrator workspace wired to the live API.
2. **Phase 7:** Cross-cutting UX hardening, accessibility and responsive audit, and browser-level integration checks.
3. **Phase 8–9:** End-to-end testing, debugging, and performance optimization.
4. **Phase 10:** Final documentation, screenshots, and repository cleanup.

---

## License / Use

Built as a learning project. Do not use it to handle real money or real customer data.
