# DailyCheck — Automated Google Ads Monitoring

DailyCheck is a professional monitoring system designed to automate the assessment of Google Ads performance. It leverages a modern decoupling pattern where business logic and scheduling are handled by a low-code workflow engine (**n8n**), while data persistence and visualization are managed by **Next.js** and **MySQL**.

## 🏗 Architecture Overview

The system is built on the principle of decoupling core logic from the UI. This allows for rapid adjustments to business rules without requiring code deployments.

```mermaid
graph TD
    %% Triggers
    subgraph Triggers
        Cron[Cron Trigger: 02:00 Daily]
        Manual[Manual Trigger]
    end

    %% n8n Workflow
    subgraph n8n_Logic["n8n Assessment Workflow"]
        Fetch[MySQL: Fetch Stats]
        Rules["JS Node: Assess Business Rules"]
        BatchInsert["MySQL: Batched Insert"]
        
        Fetch --> Rules
        Rules --> BatchInsert
    end

    %% Persistence
    subgraph Data_Layer["MySQL (Persistence)"]
        AC[account_checks]
        IS[issues]
        AL[account_logs]
    end

    %% Dashboard
    subgraph Frontend["Next.js Application"]
        UI[Dashboard UI]
        API[Prisma Server Layer]
        
        API --> UI
    end

    %% Connections
    Cron --> Fetch
    Manual --> Fetch
    BatchInsert --> AC
    BatchInsert --> IS
    BatchInsert --> AL
    Data_Layer -.-> API
```

## 🌟 System Overview

### 1. Automation & Business Logic (n8n)
All assessment logic resides within n8n. The workflow performs complex joins on historical data to compare performance periods (`last_7_days` vs `prev_7_days`). 
*   **Decoupling:** Enables non-developers to modify assessment thresholds.
*   **Performance:** Uses high-speed batched SQL insertions to handle large datasets efficiently.
*   **Edge Case Handling:** Built-in safeguards for division by zero, null values, and missing historical data.

### 2. Modern Frontend Architecture
The React application has been refactored from a flat structure into a **Feature-Based Architecture**. 
*   **Modules Layer:** Specific business domains (accounts, issues, checks) are isolated into `src/features/`.
*   **Types Layer:** Centralized TypeScript registry in `src/types/`.
*   **UI System:** Built with Ant Design 5, featuring a responsive, state-of-the-art **Light Theme**.

### 3. Data Integrity
Using **Prisma ORM** for the web layer ensures strict type safety across the dashboard. The system seeds itself automatically on first launch using local datasets processed from historical CSV exports.

## 📁 Project Structure

```text
app/                 # Next.js App Router (Routing layer)
infra/
  n8n/               # Assessment workflows (JSON)
  docker-compose.yml # Full stack orchestrator
src/
  features/          # Domain-specific components
    dashboard/
    accounts/
    issues/
    checks/
  providers/         # Theme & Registry providers
  types/             # Global TypeScript registry
  lib/               # Prisma shared client
  db/                # Seed logic & JSON data source
prisma/              # DB Schema & Migrations
```

## 🚀 Quick Start

1.  **Initialize Environment:**
    ```bash
    cp .env.example .env
    ```
2.  **Launch Stack:**
    ```bash
    docker-compose up --build
    ```
3.  **Access Points:**
    *   **UI:** `http://localhost:3000`
    *   **n8n:** `http://localhost:5678`

## ⚙️ n8n Integration

To activate the automated engine:
1.  Open n8n UI.
2.  Import `infra/n8n/workflows/daily-check.json`.
3.  Bind your **MySQL Credential** to the MySQL nodes.
4.  Toggle to **Active**.

## ⚖️ Technical Trade-offs

*   **Low-Code Logic:** Choosing n8n over a native Node.js service traded raw execution speed for extreme developer agility and visibility.
*   **Batched SQL:** We used raw SQL strings for insertions in n8n instead of an ORM to significantly reduce database round-trips and solve credential race conditions.
*   **Strict Light Theme:** The UI intentionally enforces a clean, high-contrast light mode to ensure maximum readability for analytical data tables.
