# RestroMind AI - College Project Presentation Report

This report serves as our primary evaluation dossier for Presentation 1, detailing the division of labor, system architecture, database design, and operational modules.

---

## 1. Team Distribution & Division of Labor

* **Member 1 (Auth & DB)**: `vaidikpatel178@gmail.com`
  * Integrated Supabase local security tokens and middleware router blocks.
  * Formulated Prisma DB connection schemas.
* **Member 2 (Dashboard & UI)**: `nishitprajapati171@gmail.com`
  * Designed the high-fidelity dark-mode layouts, glassmorphic panels, and Recharts grids.
  * Programmed base buttons, cards, and input component selectors.
* **Member 3 (Operations CRUD)**: `patelsubh2008@gmail.com`
  * Developed category listings and menu item sheets.
  * Handled server validation states, debounced search triggers, and pages pagination.
* **Owner (Integration & Test)**: `kavy30708-jpg`
  * Audited query pipelines, unified DB calls, and established team guides.

---

## 2. Technology Stack & Architecture

```
┌────────────────────────────────────────────────────────┐
│                      Client View                       │
│    Next.js 15 App (Tailwind CSS, Framer Motion UI)    │
└───────────┬────────────────────────────────┬───────────┘
            │                                │
            ▼ (Secure Session)               ▼ (Server Actions)
┌───────────────────────────┐    ┌───────────────────────┐
│     Supabase Auth SDK     │    │      Prisma ORM       │
└───────────┬───────────────┘    └───────────┬───────────┘
            │                                │
            ▼                                ▼
┌────────────────────────────────────────────────────────┐
│                   PostgreSQL Database                  │
└────────────────────────────────────────────────────────┘
```

* **Core Engine**: Next.js 15 & React 19 (App Router)
* **Styling**: Tailwind CSS & Glassmorphism themes
* **Database**: PostgreSQL (Supabase)
* **ORM Connection**: Prisma ORM

---

## 3. Database Schema Mapping
RestroMind AI models data relationships in a relational schema:
* `User`: Admin login accounts.
* `Restaurant`: Master workspace profile ( GST, location, and timezone settings).
* `Branch`: Outlets linked to parent restaurant.
* `Category`: Menu categories (e.g. Pizza, Mocktails).
* `MenuItem`: Individual dishes with prices, spicy indicators, and availability flags.
* `AuditLog`: Action logs documenting administrative operations.

---

## 4. Key Functional Modules

### A. Authentication & Session Guard
* Powered by Supabase Auth with custom middlewares to protect the `/dashboard` prefix route. Auto-handles tokens refresh and redirects users to sign-in on expiration.

### B. Analytical Dashboard
* Leverages Recharts area mappings to show pricing bounds and category distributions. Metric cards display immediate stock counts (featured, in-stock, out-of-stock).

### C. Restaurant Operations CRUD
* Supports adding and editing parent profiles, branch outlets, categories, and menu cards with Zod validations. Contains an auto-seeding action to initialize cafe demo content.

### D. Testing & Performance Audits
* Verified via strict TypeScript compile runs and local builds. DB queries are optimized to fetch parent context in parallel, preventing dashboard navigation lags.
