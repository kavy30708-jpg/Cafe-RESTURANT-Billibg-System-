# RestroMind AI - Local Development Guide & Milestones

This guide provides instructions for setting up your local environment, managing database syncs, checking code style, and tracking project milestones.

---

## 1. Local Quickstart

### Prerequisites
* **Node.js** (v18.x or v20.x recommended)
* **npm** (v9.x+)
* **PostgreSQL Database** (provided via Supabase connection)

### Setup Steps
1. **Clone and Install Dependencies**:
   ```bash
   git clone <repository-url>
   cd restromind-ai
   npm install
   ```

2. **Configure Environment Variables**:
   Create a `.env` file in the root directory (based on `.env.example`):
   ```env
   # Prisma database connections (Supabase Transaction & Session pools)
   DATABASE_URL="postgres://..."
   DIRECT_URL="postgres://..."

   # Supabase credentials (for client-side routing and token actions)
   NEXT_PUBLIC_SUPABASE_URL="https://..."
   NEXT_PUBLIC_SUPABASE_ANON_KEY="eyJhbGci..."
   SUPABASE_SERVICE_ROLE_KEY="eyJhbGci..."
   ```

3. **Prisma DB Validation & Generation**:
   Sync your local TS types with the database structure:
   ```bash
   npx prisma validate
   npx prisma db pull
   npx prisma generate
   ```

4. **Run Local Server**:
   Launch the development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) to view the application.

---

## 2. Code Quality & Pre-Commit Checklist

Before pushing code to your feature branch, verify compilation stability:

* **Validate Prisma Schema**:
  ```bash
  npx prisma validate
  ```
* **Run Code Linter**:
  ```bash
  npm run lint
  ```
  Ensure there are no syntax, unused imports, or JSX escape warnings.
* **Verify Production Compile**:
  ```bash
  npm run build
  ```

---

## 3. Project Milestones & Progress

We track our overall presentation features across 6 target milestones:

| Milestone | Module | Description | Status |
| :--- | :--- | :--- | :--- |
| **Milestone 1** | Module 1: Authentication | Supabase auth integration, Sign-in, Sign-up, Password recovery, and Session middleware protection. | **Complete** (Verified ✅) |
| **Milestone 2** | Module 2: Restaurant Management | Restaurant profile setup, multi-branch CRUD, category listing, menu recipes CRUD, and auto-seeding. | **Complete** (Verified ✅) |
| **Milestone 3** | Module 3: POS & Billing | Point-of-Sale billing desk, receipt printing mock, and active order tracking. | *Planned (Phase 2)* |
| **Milestone 4** | Module 4: Inventory | Stock levels tracking, recipe ingredient costings, and alerts on low-stock items. | *Planned (Phase 2)* |
| **Milestone 5** | Module 5: Advanced Analytics | Sales report export, custom date range filtering, and table charts. | *Planned (Phase 2)* |
| **Milestone 6** | Module 6: Final Testing | End-to-End browser validation tests and presentation review. | *Planned (Phase 2)* |
