# BankCore – Important Project Stages & Architecture Guide

> **Note:** This document records the original 8-milestone Core Java learning path. The current full-stack build follows the Phase 1–10 plan in the README. Backend Phases 1–5 are complete; the Web Console milestones below are retained for historical context and may use older terminology.

This document analyzes the **8 development stages (milestones)** of **BankCore** so new learners, reviewers, and contributors understand *what* happens in each stage, *why* it is built in this order, and *what critical design rules* must be preserved as the system grows from a Core Java OOP console app into a full-stack Spring Boot + MySQL web application.

---

## Stage Overview & Progress

| Stage | Milestone | Core Focus | Current Status |
| :--- | :--- | :--- | :--- |
| **Stage 1** | Milestone 1 | Project setup, package architecture, and domain class design | Completed |
| **Stage 2** | Milestone 2 | Four OOP pillars (Encapsulation, Inheritance, Polymorphism, Abstraction) | Upcoming |
| **Stage 3** | Milestone 3 | Core banking operations, business rules, and console menu | Upcoming |
| **Stage 4** | Milestone 4 | Transaction audit history and custom exception handling | Upcoming |
| **Stage 5** | Milestone 5 | End-to-end validation, edge-case testing, and debugging | Completed in backend tests |
| **Stage 6** | Milestone 6 | Relational database persistence with MySQL & JDBC | Upcoming |
| **Stage 7** | Milestone 7 | Spring Boot backend and REST API endpoints | Upcoming |
| **Stage 8** | Milestone 8 | HTML, CSS, and JavaScript frontend integration | Upcoming |

---

## Detailed Analysis of Each Stage (What Other Users Should Know)

### Stage 1: Project Setup & Domain Class Design (Completed)
- **What happens:** We establish the 5-package layout (`model`, `service`, `repository`, `exception`, `main`) and design the foundational domain models: `Customer`, `Account`, and `Transaction`.
- **Why it matters:** Separating data models (`model`) from business logic (`service`), storage (`repository`), errors (`exception`), and UI/startup (`main`) prevents "spaghetti code inside `main()`".
- **Key insights for contributors:**
  - `Customer` and `Account` are separate classes so one customer can own multiple accounts later, and each class maps cleanly to a future SQL table (`customers`, `accounts`, `transactions`).
  - `Main.main()` delegates immediately to `BankCoreApp` so startup stays decoupled from application workflow.
  - Monetary values start as `double` in Stage 1 for beginner readability, with a planned migration path to `BigDecimal` when moving toward production/Spring Boot precision requirements.

### Stage 2: Implementing the Four OOP Pillars
- **What happens:** `Account` becomes an `abstract` parent class with specialized subclasses (`SavingsAccount`, `CurrentAccount`), validated setters/state updates, and polymorphic operations (e.g., account-specific withdrawal rules and interest/overdraft behavior).
- **Why it matters:** Models real banking products cleanly without fragile `if/else` chains scattered across the codebase.
- **Key insights for contributors:**
  - Never expose raw mutable balance setters like `setBalance(amount)` without domain validation—balance changes should happen only through controlled methods like `deposit` and `withdraw`.

### Stage 3: Banking Operations & Layered Services
- **What happens:** In-memory repositories (backed by Java Collections such as `Map` / `List`) and `BankService` implement account creation, unique account number generation, deposits, withdrawals, balance checks, transfers, account search, and safe account closure, driven by an interactive console menu.
- **Why it matters:** Putting storage behind a `repository` layer ensures that switching from in-memory Java Collections to MySQL in Stage 6 requires changing only the repository implementation—not the service logic or menu.
- **Key insights for contributors:**
  - **Closing an account safely:** An account should be marked inactive/closed rather than deleted from memory/history, and closed accounts must block all future deposits, withdrawals, and transfers.
  - **Transfers must be atomic in logic:** Validate *both* source and destination accounts (existence, active status, sufficient funds, non-negative amount) before modifying either balance.

### Stage 4: Transaction History & Custom Exception Handling
- **What happens:** Every valid monetary action records an immutable `Transaction` entry, and custom exceptions in `com.bankcore.exception` (such as invalid amount, insufficient balance, account not found, or closed account exceptions) replace silent failures.
- **Why it matters:** Real banking systems never fail silently or crash with raw `InputMismatchException` / `NullPointerException`. Every balance change must leave an auditable trail.
- **Key insights for contributors:**
  - Console input parsing must safely catch invalid user input (e.g., entering letters instead of numbers) so the menu loop never crashes.

### Stage 5: Validation, Testing & Debugging
- **What happens:** Systematic verification of boundary cases: zero/negative amounts, over-withdrawal, self-transfers, duplicate account numbers, nonexistent accounts, closed account operations, and malformed console input.
- **Why it matters:** Establishes confidence in core banking invariants *before* introducing database connectivity or HTTP APIs.

### Stage 6: MySQL Database Integration (JDBC)
- **What happens:** Replace or supplement in-memory collections with JDBC-backed repositories connected to a MySQL schema (`customers`, `accounts`, `transactions`).
- **Why it matters:** Data persists across restarts, and transfers can leverage SQL transactions (`COMMIT` / `ROLLBACK`) to guarantee consistency.
- **Key insights for contributors:**
  - Always use `PreparedStatement` (never string-concatenated SQL) to prevent SQL injection.
  - Keep database credentials out of version control (`.env` or external config).

### Stage 7: Spring Boot REST API
- **What happens:** Expose the existing `service` and `model` concepts via REST controllers (e.g., `/api/accounts`, `/api/transactions`) with JSON request/response DTOs and centralized `@RestControllerAdvice` exception handling.
- **Why it matters:** Because `service` and `model` were decoupled from `Scanner`/`System.out` in Stages 1–5, business logic transitions smoothly into HTTP endpoints.

### Stage 8: Frontend Integration (HTML, CSS, JavaScript)
- **What happens:** Build a browser-based dashboard that consumes the Spring Boot REST API using `fetch()` for creating accounts, performing deposits/withdrawals/transfers, and viewing live transaction history.
- **Why it matters:** Completes the transformation from a beginner OOP console lab into a realistic full-stack banking application.
