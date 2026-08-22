# RestroMind AI - Smart Restaurant Management System

RestroMind AI is a modern, enterprise-grade full-stack restaurant administration ecosystem built for multi-outlet management, POS order billing, inventory stock control, customer analytics, table seating, reservation management, staff rosters, and financial P&L reporting.

---

## 1. Project Overview

RestroMind AI streamlines restaurant operations from a centralized cloud control panel. By combining multi-tenant data segmentation, role-based workflows, and real-time analytics, RestroMind provides business operators with complete visibility across outlets.

---

## 2. Key Modules & Features

### 🏢 Module 1: Core Foundation & Administration
* **Multi-Outlet Branch Management**: Create, edit, and filter physical outlet locations and assign managers.
* **Menu & Category Engine**: Define categories (Pizza, Beverages, Dessert, etc.) and associate dishes with pricing, variants, spice levels, and dietary flags.
* **Global Search Finder**: Unified cross-entity search across Branches, Categories, and Menu Items.
* **Brand Profile Hub**: Manage business hours, tax IDs, location metadata, and currency settings.

### 📦 Module 2: Complete Restaurant Operations Suite
* **Inventory Management** (`/dashboard/inventory`): Stock levels tracking, purchase vs. selling pricing, minimum stock alerts, and expiry date management.
* **Supplier Network** (`/dashboard/suppliers`): Vendor directory, GST registration, contact profiles, and supplied product counts.
* **Customer Directory** (`/dashboard/customers`): Guest profiles, order history logs, lifetime spend tracking, and loyalty rewards engine.
* **Order Management** (`/dashboard/orders`): POS order creation, kitchen status workflows (`PENDING` ➔ `ACCEPTED` ➔ `PREPARING` ➔ `READY` ➔ `COMPLETED`), and status filters.
* **POS Billing System** (`/dashboard/billing`): Instant bill generation, GST (5%) & tax computation, discount application, payment methods (Cash, Card, UPI), and printable tax invoices.
* **Table Management** (`/dashboard/tables`): Floor layout grid, seating capacity, table status matrix (`AVAILABLE`, `OCCUPIED`, `RESERVED`, `CLEANING`), and digital QR code menus.
* **Reservation System** (`/dashboard/reservations`): Booking calendar, party size tracking, table assignments, and guest notifications.
* **Employee & Staff Roster** (`/dashboard/employees`): Staff profiles, role permissions (Manager, Chef, Cashier, Waiter, Cleaner, Staff), attendance clock-in, salary tracking, and leave management.
* **Financial Reports Dashboard** (`/dashboard/reports`): Daily, Monthly, and Yearly sales charts, Profit & Loss statements, inventory valuation, and top-selling food items.
* **Executive Dashboard Integration** (`/dashboard`): 8 summary KPI cards, real-time audit event feed, and quick operational task shortcuts.

---

## 3. Technology Stack

* **Framework**: Next.js 15 (App Router, React Server Components)
* **Library**: React 19
* **Language**: TypeScript (Strict mode)
* **Database**: PostgreSQL (hosted on Supabase)
* **ORM**: Prisma ORM v5.22.0
* **Authentication**: Supabase Auth & Next.js 15 Middleware
* **Form & Validation**: React Hook Form & Zod
* **Styling & UI**: Tailwind CSS & ShadCN UI
* **Charts & Telemetry**: Recharts
* **Icons & Motion**: Lucide React & Framer Motion
* **Notifications**: Sonner

---

## 4. Local Installation & Setup

```bash
# 1. Clone the repository
git clone <repository-url>
cd restromind-ai

# 2. Install dependencies
npm install

# 3. Generate Prisma client
cmd /c npx prisma generate

# 4. Run database migrations or push schema
cmd /c npx prisma db push

# 5. Run the development server
npm run dev
```

---

## 5. Directory Architecture

* `/app/dashboard`: Page views for Inventory, Suppliers, Customers, Orders, Billing, Tables, Reservations, Employees, Reports, Search, Profile, Categories, Menu, and Branches.
* `/lib/validations/actions`: Server Actions for database writes, Zod schemas, and audit logging.
* `/components/ui`: ShadCN UI atomic components (Buttons, Inputs, Cards, Badges, Modals).
* `/prisma`: `schema.prisma` database definitions and model relations.

---

## 6. Verification & Quality Assurance

```bash
# Type safety check
tsc --noEmit

# ESLint validation
npm run lint

# Production build check
npm run build
```
