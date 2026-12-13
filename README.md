# BankCore – Bank Management System (Java OOP to Full-Stack)

**BankCore** is a step-by-step, beginner-friendly Bank Management System built in **Java**. It starts as a clean, layered Core Java Object-Oriented Programming (OOP) console application and is architected to evolve incrementally into a database-backed **MySQL + JDBC** system and ultimately a **Spring Boot + HTML/CSS/JavaScript** full-stack web application.

> **Current Status:** **Milestone 1 Completed** (Project setup, layered package architecture, and core domain class design).  
> See [docs/PROJECT_STAGES.md](docs/PROJECT_STAGES.md) for a detailed analysis of all 8 development stages and key architectural notes for contributors.

---

## Project Overview

The goal of BankCore is twofold:
1. **Learn and apply the four fundamental OOP pillars** (Encapsulation, Inheritance, Polymorphism, and Abstraction) in a working, real-world banking domain rather than isolated textbook snippets.
2. **Practice clean software architecture** by separating models, business services, data repositories, custom exceptions, and application entry points from Day 1 so the codebase scales cleanly across milestones.

---

## Features

### Implemented (Milestone 1)
- Clean 5-package layered Java project structure (`model`, `service`, `repository`, `exception`, `main`).
- Core domain models:
  - `Customer` — stores customer identity and contact details.
  - `Account` — models account number, owner relationship, balance, account type, and active/closed state.
  - `Transaction` — models timestamped financial records (`LocalDateTime`).
- Dedicated `BankCoreApp` startup coordinator separated from `Main.main()` to verify the initial design.

### Planned (Milestones 2–8)
- **Milestone 2:** Abstract `Account` hierarchy (`SavingsAccount`, `CurrentAccount`), validated encapsulation, and polymorphic account rules.
- **Milestone 3:** Interactive console banking operations (create account, unique account number generation, deposit, withdraw, balance check, transfer, search, safe account closure).
- **Milestone 4:** Full transaction audit history and custom exception handling.
- **Milestone 5:** Comprehensive edge-case validation and testing.
- **Milestone 6:** MySQL database persistence via JDBC.
- **Milestone 7:** Spring Boot REST API backend.
- **Milestone 8:** HTML, CSS, and JavaScript frontend interface.

---

## Technology Stack

### Initial Core Java Version (Milestones 1–5)
- **Language:** Java (JDK 17+)
- **Core Concepts:** Object-Oriented Programming (OOP), Collections Framework, Exception Handling, `java.time` API
- **Database (Milestone 6):** MySQL + JDBC

### Future Full-Stack Version (Milestones 7–8)
- **Backend:** Java Spring Boot, REST API
- **Database:** MySQL
- **Frontend:** HTML, CSS, JavaScript

---

## OOP Concepts Demonstrated

| OOP Concept | How It Is Applied in BankCore | Milestone |
| :--- | :--- | :--- |
| **Encapsulation** | Private fields in `Customer`, `Account`, and `Transaction` exposed via controlled getters/setters and validated domain methods | Milestone 1 (foundation) & Milestone 2 |
| **Inheritance** | `SavingsAccount` and `CurrentAccount` extending a shared parent `Account` class | Milestone 2 |
| **Polymorphism** | Overridden account-specific operations (e.g., withdrawal rules, interest/overdraft handling) resolved at runtime | Milestone 2 |
| **Abstraction** | Abstract `Account` base class and clean service/repository boundaries hiding implementation details | Milestone 2 & Milestone 3 |

---

## Project Folder Structure

```text
bankcore/
├── docs/
│   └── PROJECT_STAGES.md          # Detailed analysis of all 8 stages & contributor notes
├── src/
│   └── com/
│       └── bankcore/
│           ├── exception/         # Custom exceptions (Milestone 4)
│           ├── main/
│           │   ├── BankCoreApp.java   # Application startup coordinator
│           │   └── Main.java          # Minimal JVM entry point
│           ├── model/
│           │   ├── Account.java       # Core bank account model
│           │   ├── Customer.java      # Bank customer model
│           │   └── Transaction.java   # Timestamped transaction model
│           ├── repository/        # Data storage & retrieval layer (Milestones 3 & 6)
│           └── service/           # Banking business logic layer (Milestone 3)
├── .gitignore
└── README.md
```

---

## Important Project Stages Analysis

To help learners and contributors follow how BankCore grows safely without rewrites, all 8 stages are analyzed in [docs/PROJECT_STAGES.md](docs/PROJECT_STAGES.md), including:
- Why `Customer` and `Account` are modeled separately.
- Why `Main.main()` delegates to `BankCoreApp`.
- How the `repository` package isolates in-memory Collections from future MySQL/JDBC storage.
- Why closed accounts are marked inactive rather than deleted, and why transfers validate both accounts before mutating balances.

---

## Installation Instructions

1. **Install Java Development Kit (JDK 17 or higher):**
   Verify your installation in a terminal:
   ```bash
   java -version
   javac -version
   ```
2. **Clone the repository:**
   ```bash
   git clone <your-repository-url>
   cd bankcore
   ```

---

## Execution Instructions

### Windows (PowerShell)
```powershell
New-Item -ItemType Directory -Force -Path out | Out-Null
javac -d out src/com/bankcore/model/*.java src/com/bankcore/main/*.java
java -cp out com.bankcore.main.Main
```

### Linux / macOS (Bash)
```bash
mkdir -p out
javac -d out src/com/bankcore/model/*.java src/com/bankcore/main/*.java
java -cp out com.bankcore.main.Main
```

---

## Sample Output (Milestone 1)

```text
======================================================
         Welcome to BankCore (Java OOP System)        
======================================================
Milestone 1 Verification: Package & Class Design Check
------------------------------------------------------
Customer    : Customer{customerId='CUST-1001', fullName='Aarav Sharma', email='aarav.sharma@example.com', phoneNumber='+91-9876543210'}
Account     : Account{accountNumber='BC-10001', owner='Aarav Sharma', accountType='SAVINGS', balance=5000.00, status=ACTIVE}
Transaction : Transaction{transactionId='TXN-10001', accountNumber='BC-10001', type='DEPOSIT', amount=5000.00, timestamp=2026-12-13 23:11:01, description='Initial opening deposit'}
------------------------------------------------------
Status: Milestone 1 project setup and model classes verified successfully!
```

---

## Future Enhancements

- Role-based authentication and PIN/password hashing.
- Automated JUnit 5 unit and integration tests.
- `BigDecimal` precision refactoring for financial calculations.
- Docker Compose setup for Spring Boot + MySQL deployment.
