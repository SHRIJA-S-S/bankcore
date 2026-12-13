# Phase 6 — React Banking Workspace

This document records the frontend implemented in Phase 6, the decisions behind it, and how it was verified.

## 1. Objective

Build the complete BankCore user interface against the real REST API:

- Authentication screens for registration and sign-in.
- A customer workspace for dashboards, accounts, money movement, history, and profile security.
- An administrator workspace for portfolio oversight, customer/account search, and ledger review.
- A consistent design system, responsive layout, and explicit loading, error, and empty states.

No mock banking data is shipped. Every balance, limit, and transaction shown in the UI comes from the Spring Boot API.

---

## 2. Routes

| Route | Access | Purpose |
| :--- | :--- | :--- |
| `/login` | Public | Sign in and restore a JWT session |
| `/register` | Public | Create a customer profile |
| `/` | Customer | Dashboard: totals, accounts, recent activity |
| `/accounts` | Customer | Account cards and summary figures |
| `/accounts/:accountNumber` | Customer | Balance, terms, filters, history, deposit/withdraw/close |
| `/transfer` | Customer | Transfer form, live summary, receipt |
| `/profile` | Customer or admin | Profile details, password change, sign-out all |
| `/admin` | Admin | Overview, portfolio metrics, newest accounts |
| `/admin/customers` | Admin | Paginated customer search |
| `/admin/accounts` | Admin | Paginated account search and closure |
| `/admin/transactions` | Admin | Paginated ledger search |
| any other path | Public | Not-found page |

Guards redirect authenticated users away from auth pages, keep customers out of `/admin/**`, and keep administrators out of customer-only banking pages.

---

## 3. Frontend Structure

```text
frontend/src/
├── api/
│   ├── client.ts        # fetch wrapper, ApiError, 401 handling, query builder
│   └── endpoints.ts     # authApi, accountsApi, transactionsApi, customersApi, adminApi
├── components/
│   ├── banking/         # account cards, money modal, create-account, type badges
│   ├── layout/          # AppShell, AuthLayout, Logo
│   └── ui/              # Button, Input/Select/Textarea, Card, Badge, Modal, Table, ...
├── context/             # AuthContext (session lifecycle), ToastContext
├── hooks/               # useApi, useDebounced, useDocumentTitle
├── pages/               # auth/, admin/, customer pages, NotFoundPage
├── routes/guards.tsx    # RequireAuth, PublicOnly, CustomerOnly, AdminOnly
├── types/api.ts         # Typed API contracts
└── utils/               # cn, INR/date formatting, localStorage session
```

### Session lifecycle

1. `AuthContext` reads `bankcore.session.v1` from `localStorage` on boot.
2. It validates the token with `GET /api/auth/me`.
3. A network failure keeps the cached session so the workspace can show retryable error states.
4. An explicit `401` clears storage and returns the user to `/login`.
5. Password change stores the newly issued token and revokes older tokens server-side.
6. Sign-out calls `/api/auth/logout`, then clears local storage even if the server is unreachable.

---

## 4. API Client Decisions

- A single `request<T>()` function handles JSON headers, the bearer token, error parsing, and network failures.
- `ApiError` exposes `status` and `fieldErrors`, so forms can attach server validation to the correct field.
- Validation failures (`400`) and business conflicts (`409`) are rendered inline; the raw server message is never hidden behind a generic label.
- `401` handling is opt-in per endpoint. Sign-in, registration, password change, and logout must not destroy an existing session when a `401` is a form-level result.
- Query strings are built centrally and empty filters are omitted.

---

## 5. Design System

Design tokens are defined in `frontend/tailwind.config.js`:

- Canvas `#F8FAFC`; white panels; hairline borders `#E2E8F0`.
- Navy primary `#0F2942`; credit/active `#15803D`; debit/error `#B91C1C`; warning `#B45309`.
- Inter sans-serif, `tabular-nums` for money, compact uppercase labels.
- No gradients, glassmorphism, decorative shapes, emojis, fake charts, or non-functional buttons.

The shared component layer keeps spacing, focus rings, disabled states, and error styling consistent. Table views switch to stacked rows on narrow screens (with a horizontal scroll container as a fallback), forms and page headers reflow to a single column, and the sidebar becomes an overlay drawer.

Dialogs are portalled to `document.body`, labelled by their heading, trap Tab within the dialog, close on Escape or backdrop click, lock page scrolling, focus the first form field when present, and return focus to the trigger on close.

---

## 6. Feature Notes

### Customer

- Dashboard aggregates total balance and withdrawable funds from active accounts and merges recent transactions across them.
- Account detail supports type, text, and date-range filters, server pagination, and preserves the ledger after closure.
- Deposits, withdrawals, and transfers reuse one idempotency key per form session, so a duplicate submit cannot post twice.
- Account closure is disabled in the UI until the balance is exactly zero, matching the server rule.
- Transfers validate the destination and available limit client-side for fast feedback; the server remains authoritative and returns a receipt.
- Profile editing refreshes the cached user summary; password change replaces the token and revokes older sessions.

### Administrator

- Overview metrics are computed by the server from persisted data.
- Customer, account, and ledger tables share debounced search, status/type filters, and pagination.
- Account closure requires confirmation and explains the zero-balance rule.
- Administrators cannot open customer-only banking pages; customer data is exposed only through admin endpoints.

---

## 7. Verification

Run from `frontend/`:

```powershell
npm install
npm run build
```

Recorded result (2026-12-14):

```text
tsc -b: passed (strict, noUnusedLocals, noUnusedParameters)
vite build: 1,628 modules transformed
dist/assets/index-*.js   289.50 kB | gzip 81.22 kB
dist/assets/index-*.css   27.74 kB | gzip  5.85 kB
```

Because MySQL is unavailable in this environment, route rendering and interaction were also exercised headlessly with Microsoft Edge against a temporary local fixture API. The fixture server lived outside the repository and is not part of the app.

Verified:

- `/login`, `/register`, and an unknown path render the correct pages.
- A stored customer session renders the dashboard, accounts, account detail, transfer, and profile pages with INR-formatted data.
- A stored administrator session renders the overview, customers, accounts, and ledger pages.
- Customers visiting `/admin` are redirected to the customer overview, and administrators visiting `/accounts` are redirected to `/admin`.
- Responsive measurements at 390 px, 900 px, and 1440 px across all nine application routes found no page-level horizontal overflow, no unintended nested scrollers, no sub-10px text, and a correctly off-canvas drawer.
- Dialogs open with focus inside, expose an accessible name, lock body scroll, and close on Escape; the deposit form rejects an empty submit with inline validation; the transfer form rejects an empty submit; the admin close dialog disables confirmation while the balance is nonzero; the mobile drawer opens, navigates, and closes.

A full browser walkthrough against a live MySQL-backed API remains part of Phase 7/8 integration testing.

---

## 8. Known Frontend Limitations

- No checked-in component or browser E2E suite yet; the checks above were ad-hoc headless scripts, not part of the repository.
- No email-change workflow; the profile page displays email as read-only.
- Filters and pagination live in component state and are not encoded in the URL, so refreshing resets them.
- The interface is intentionally a single-currency (INR) simulation.
