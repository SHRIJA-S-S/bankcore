# Phase 5 — Authentication & Security

This document records what was implemented in Phase 5, why each decision was made, and how it was verified.

## 1. Objective

Add a complete, server-enforced authentication/authorization layer to BankCore:

- Customer registration and login.
- BCrypt password hashing (never plaintext).
- Stateless JWT authentication on every protected request.
- Role-based access control (`ROLE_CUSTOMER`, `ROLE_ADMIN`).
- Server-side token revocation for logout and password changes.
- Brute-force protection on the login endpoint.
- A controlled way to create the first administrator.
- Authentication-focused automated tests.

Public registration can create **customers only**. Admin accounts are created through an operator-controlled bootstrap, never through the public API.

---

## 2. Authentication Flow

```text
Register
  POST /api/auth/register
    -> validate request DTO
    -> reject duplicate email/phone
    -> BCrypt-hash password
    -> assign ROLE_CUSTOMER
    -> create Customer profile
    -> issue JWT (subject = email, roles, token version)
    -> 201 Created

Login
  POST /api/auth/login
    -> check brute-force lockout
    -> AuthenticationManager verifies BCrypt hash
    -> issue JWT
    -> 200 OK

Protected request
  Authorization: Bearer <jwt>
    -> JwtAuthenticationFilter extracts token
    -> verifies signature + expiry + token version
    -> loads current user/roles from database
    -> populates SecurityContext
    -> controller receives Authentication

Logout
  POST /api/auth/logout
    -> increments users.token_version
    -> every token issued before this point becomes invalid
```

### Why token versioning?

A JWT is normally valid until it expires, even after a user logs out. BankCore adds a `tv` claim (token version) to each token and stores the current value on `users.token_version`.

- Logout increments the stored version.
- Password change increments the stored version and issues one fresh token.
- The JWT filter rejects any token whose `tv` claim does not match the database.

This gives real server-side revocation without introducing a session store.

---

## 3. API Endpoints

| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Create a customer account and return a JWT |
| `POST` | `/api/auth/login` | Public | Verify credentials and return a JWT |
| `GET` | `/api/auth/me` | Authenticated | Return the current user summary |
| `POST` | `/api/auth/change-password` | Authenticated | Change password, revoke old tokens, return a fresh JWT |
| `POST` | `/api/auth/logout` | Authenticated | Revoke all tokens issued to the user |
| `GET` | `/api/health` | Public | Service health check |

### Example requests

**Register**

```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Neha Iyer",
    "email": "neha@example.com",
    "phone": "+91-9876543210",
    "address": "Pune, Maharashtra",
    "password": "BankCore#123"
  }'
```

**Login**

```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"neha@example.com","password":"BankCore#123"}'
```

**Authenticated call**

```bash
curl http://localhost:8080/api/auth/me \
  -H "Authorization: Bearer <token>"
```

**Logout**

```bash
curl -X POST http://localhost:8080/api/auth/logout \
  -H "Authorization: Bearer <token>"
```

---

## 4. Security Decisions

| Requirement | Implementation |
| :--- | :--- |
| Password hashing | `BCryptPasswordEncoder(12)` |
| Password policy | 8–100 characters, at least one letter and one number (server + DTO validation) |
| Authentication | Stateless JWT (HMAC-SHA256) via `jjwt` 0.12.6 |
| JWT secret | Required `JWT_SECRET` environment value, minimum 32 characters; no hardcoded default |
| Authorization | `ROLE_CUSTOMER` / `ROLE_ADMIN` authorities from the `roles` table |
| Admin protection | `/api/admin/**` requires `ROLE_ADMIN`; public registration cannot create admins |
| Ownership checks | Account and transaction services verify the authenticated customer owns the account |
| Logout / revocation | Per-user `token_version` stored in MySQL and embedded in JWT (`tv` claim) |
| Brute force | 5 failed logins lock that email for 15 minutes (in-memory, configurable) |
| User enumeration | Login always returns the same `401 Invalid email or password` message |
| CORS | Explicit allowed origins from `CORS_ALLOWED_ORIGINS`; credentials enabled |
| CSRF | Disabled intentionally because the API is stateless and JWT-based (no cookies) |
| SQL injection | Spring Data JPA parameter binding; no string-concatenated SQL |
| Secrets storage | `.env` is gitignored; Spring Boot imports it automatically as optional configuration |
| Error responses | Centralized JSON errors; no stack traces or hashes leaked to clients |

### First administrator

Set both values once, then start the backend:

```env
BOOTSTRAP_ADMIN_EMAIL=admin@bankcore.local
BOOTSTRAP_ADMIN_PASSWORD=UseAStrongAdminPassword123
```

`AdminBootstrap` creates the account with `ROLE_ADMIN` if it does not exist. Remove the variables after the first startup. The password must be at least 12 characters and is stored only as a BCrypt hash.

---

## 5. Files Added or Changed

### Added

- `controller/AuthController.java`
- `security/BankCoreUserPrincipal.java`
- `security/LoginAttemptService.java`
- `exception/TooManyRequestsException.java`
- `config/AdminBootstrap.java`
- `db/migration/V3__add_token_version.sql`
- `src/test/java/com/bankcore/auth/AuthenticationIntegrationTest.java`
- `src/test/java/com/bankcore/security/JwtServiceTest.java`
- `src/test/java/com/bankcore/security/LoginAttemptServiceTest.java`

### Changed

- `SecurityConfig` — explicitly disables HTTP Basic/form login; keeps stateless JWT and RBAC.
- `JwtService` — adds `tv` claim and validates token version.
- `CustomUserDetailsService` — returns `BankCoreUserPrincipal` with token version.
- `User` — adds `token_version` and `revokeIssuedTokens()`.
- `AuthService` / `AuthServiceImpl` — adds logout, revocation, lockout, and fresh-token password change.
- `RegisterRequest` / `ChangePasswordRequest` — stronger password policy.
- `GlobalExceptionHandler` — maps authentication failures to `401`.
- `RestAuthenticationEntryPoint` / `RestAccessDeniedHandler` — use Spring Boot 4's Jackson 3 `JsonMapper`.
- `application.yml` — optional `.env` import, lockout config, admin bootstrap config.
- `.env.example` — lockout and bootstrap settings.

### Bug fixed before Phase 5 work

The backend uses Spring Boot 4.0.10, which ships Jackson 3 (`tools.jackson`). The two security handlers imported Jackson 2 (`com.fasterxml.jackson`). No Jackson 2 `ObjectMapper` bean exists, so the Spring context failed to start and **all integration tests failed**. The handlers now use `tools.jackson.databind.json.JsonMapper`.

---

## 6. Verification

Command (Windows PowerShell):

```powershell
$env:JAVA_HOME='C:\Program Files\Eclipse Adoptium\jdk-17.0.21.10002-hotspot'
cd backend
.\mvnw.cmd test
```

Result recorded on 2026-12-14:

```text
Tests run: 18, Failures: 0, Errors: 0, Skipped: 0
BUILD SUCCESS
```

Coverage added by Phase 5:

- Successful registration returns a usable token.
- Password is stored as a BCrypt hash, not plaintext.
- Weak password and invalid email return field-level `400` errors.
- Duplicate email returns `409`.
- Correct login succeeds; wrong password and unknown email return `401`.
- Protected routes return `401` without a token.
- Customers receive `403` on admin routes; admins receive `200`.
- Password change invalidates the old token and issues a working new token.
- Logout invalidates the current token server-side.
- Repeated failed logins return `429`.
- JWT signature tampering, expiry, and token-version revocation are rejected.

### Note about MySQL

The automated tests run against H2 in MySQL compatibility mode. A live MySQL 8 instance was not available in this development environment, so the Flyway `V3` migration has **not** been executed against a real MySQL server here. The statement is standard MySQL 8 syntax (`ALTER TABLE ... ADD COLUMN ... BIGINT NOT NULL DEFAULT 0`). Run `docs/MYSQL_SETUP.sql`, configure `.env`, and start the backend to apply it.

---

## 7. Known Limitations / Next Phase

- The React authentication screens are **not** part of Phase 5; they were implemented in Phase 6 (see [PHASE_6_FRONTEND.md](PHASE_6_FRONTEND.md)).
- No refresh-token rotation. Tokens expire after `JWT_EXPIRATION_MS` (24 hours by default) and the user logs in again.
- The login lockout map is per backend instance. A multi-instance deployment should use Redis or a shared cache.
- Registration intentionally reveals whether an email/phone already exists so the customer gets a useful error. A production privacy review may choose a generic response.
- Rate limiting is keyed by email, not IP. Add a gateway/IP layer for broader abuse protection.
- This remains an educational banking simulation, not a regulated production banking system.
