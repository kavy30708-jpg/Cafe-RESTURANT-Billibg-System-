# RestroMind AI - GitHub Collaboration & Contribution Guide

Welcome to the RestroMind AI development repository. This guide establishes the division of responsibilities, git branch mapping, and collaboration protocols for our 4-member engineering team.

---

## 1. Team Roles & Responsibilities

The codebase is structured so work can be divided cleanly among 4 collaborators:

### 👤 Member 2: vaidikpatel178@gmail.com
* **Branch**: `feature/auth-database`
* **Responsibilities**:
  * Manage and sync the Prisma schema (`prisma/schema.prisma`).
  * Maintain Supabase client/server initializers (`lib/supabase/`).
  * Optimize authentication routes and session redirects in `middleware.ts`.
  * Ensure role-based security filters on all database queries.

### 👤 Member 3: nishitprajapati171@gmail.com
* **Branch**: `feature/dashboard-ui`
* **Responsibilities**:
  * Maintain the root layout (`app/layout.tsx`) and global theme styles (`app/globals.css`).
  * Polish the main interactive dashboard (`app/dashboard/analytics-dashboard.tsx`).
  * Maintain Recharts components, metric cards, and responsive sidebar animations.
  * Optimize client-side render cycles to prevent page layout shifts.

### 👤 Member 4: patelsubh2008@gmail.com
* **Branch**: `feature/restaurant-crud`
* **Responsibilities**:
  * Maintain server actions in `lib/actions/` (branch, category, menu items, profile, seed).
  * Build Zod form schema validations and handle API feedback states.
  * Polish form fields and action modals (Add/Edit/Delete dialogs).
  * Implement query filters, debounced searches, and lists pagination.

### 👤 Owner: kavy30708-jpg
* **Branches**: `main` & `feature/testing-performance`
* **Responsibilities**:
  * Build unit tests and query validation suites.
  * Audit Prisma queries to consolidate reads and reduce database round-trips.
  * Maintain the audit logging helper (`lib/actions/audit.ts`) and logging tables.
  * Oversee production merges, releases, and maintain project documentation.

---

## 2. Git Workflow & Branching Strategy

To keep the repository clean and avoid merge conflicts, we follow a strict branching model:

```mermaid
gitGraph
  commit id: "Initial Build"
  branch feature/auth-database
  branch feature/dashboard-ui
  branch feature/restaurant-crud
  branch feature/testing-performance
  checkout feature/auth-database
  commit id: "Auth fix"
  checkout feature/dashboard-ui
  commit id: "Glow themes"
  checkout feature/restaurant-crud
  commit id: "Menu CRUD"
  checkout feature/testing-performance
  commit id: "Query audit"
  checkout main
  merge feature/auth-database
  merge feature/dashboard-ui
  merge feature/restaurant-crud
  merge feature/testing-performance
```

### Git Steps for Team Members:

1. **Clone the Repository**:
   ```bash
   git clone <repository-url>
   cd restromind-ai
   ```

2. **Checkout Your Assigned Branch**:
   ```bash
   # Sync remote branches
   git fetch origin
   
   # Checkout your feature branch
   git checkout <your-feature-branch>
   ```

3. **Local Setup & Development**:
   Create a `.env.local` containing your credentials (never commit this file). Run:
   ```bash
   npm install
   npx prisma generate
   npm run dev
   ```

4. **Committing Changes**:
   Write descriptive commit messages in imperative mood:
   ```bash
   git add .
   git commit -m "feat: optimize metrics parallel query batching"
   git push origin <your-feature-branch>
   ```

5. **Submitting Pull Requests (PRs)**:
   * Push your branch to GitHub.
   * Open a PR targeting the `main` branch.
   * Assign at least one peer team member to review.
   * Confirm that the GitHub Actions build pipeline passes with zero warnings.
