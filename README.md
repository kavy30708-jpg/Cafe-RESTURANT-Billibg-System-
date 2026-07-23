# RestroMind AI - Powered Restaurant Management System

RestroMind AI is a modern, premium full-stack restaurant administration ecosystem built for multi-outlet management, menu configuration, and real-time operations analytics. 

This repository is structured for a 4-member engineering team.

---

## 1. Project Overview

RestroMind AI streamlines restaurant administration from a centralized cloud dashboard. By combining multi-tenant data segmentation, role-based workflows, and real-time analytics, RestroMind provides business operators with full operational visibility across outlets.

---

## 2. Key Features

* **Multi-Outlet Branch Management**: View, add, and filter multiple physical outlet branches.
* **Menu & Category CRUD**: Define categories (e.g. Pizza, Beverages) and associate dishes with prices, spice levels, preparation times, and vegetarian indicators.
* **Auto-Seeding Presentation Mode**: Automatically populates the PostgreSQL database with realistic sample café data upon first load, making the graphs and tables ready for evaluation.
* **Interactive Analytics Dashboard**: Visualizes category distributions, average pricing models, and total stock indicators.
* **Activity Audit Log**: Tracks administrative CRUD operations with filterable logs.
* **Premium Glassmorphic UI**: High-fidelity dark mode dashboard with radial gradients, glass effects, and animations.

---

## 3. Tech Stack

* **Framework**: Next.js 15 (App Router, Server Components)
* **Language**: TypeScript
* **Database**: PostgreSQL (hosted on Supabase)
* **ORM**: Prisma ORM
* **Styling**: Tailwind CSS & custom CSS variables
* **Charts**: Recharts telemetry
* **State Management**: Zustand
* **Icons**: Lucide Icons
* **Animations**: Framer Motion

---

## 4. Local Installation

```bash
# 1. Clone the repository
git clone <repository-url>
cd restromind-ai

# 2. Install dependencies
npm install

# 3. Create .env.local file with Supabase & Database credentials

# 4. Generate Prisma schema client
npx prisma generate

# 5. Run the local dev server
npm run dev
```

---

## 5. Folder Structure

For a full directory tree, see [PROJECT_STRUCTURE.md](file:///c:/projects/PROJECT_STRUCTURE.md).
* `/app`: App Router views, Endpoints, and Global Styles.
* `/components/ui`: Base styled controls (Buttons, inputs, helpers).
* `/lib/actions`: Server actions (database CRUD writes).
* `/prisma`: Database mapping definitions.

---

## 6. Team Members & Git Workflow

Our team divides development roles and collaborates using logical branch mappings. For detailed guidelines, see [CONTRIBUTING.md](file:///c:/projects/CONTRIBUTING.md).

| Name | Role | Branch |
| :--- | :--- | :--- |
| **Member 1 (Auth & DB)** | Authentication, Supabase, Schema, and Middleware | `feature/auth-database` |
| **Member 2 (Dashboard & UI)** | Main Dashboard, Themes, Recharts, and Spacing | `feature/dashboard-ui` |
| **Member 3 (CRUD Actions)** | Branch, Category, and Menu CRUD Server Actions | `feature/restaurant-crud` |
| **Member 4 (Testing & Docs)** | Performance Audits, Query optimization, Walkthroughs | `feature/testing-performance` |

---

## 7. Future Scope
* **Module 3: Billing & Billing Desk**: Interactive point-of-sale checkout and order tracker.
* **Module 4: Inventory & Stock Control**: Ingredient levels warning alerts and cost tracking.
* **Module 5: Sales Reports**: Excel/PDF receipt extraction.
