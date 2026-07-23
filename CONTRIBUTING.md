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

---

## 3. Collaboration & Branch Rules

1. **Protect Main**: The `main` branch holds the stable production build. Direct pushes to `main` are restricted. All development must take place on the assigned feature branches.
2. **Synchronize Main**: Before coding a new change, ensure your feature branch is synced with `main`:
   ```bash
   git checkout main
   git pull origin main
   git checkout <your-feature-branch>
   git merge main
   ```
3. **Resolve Conflicts Locally**: Merge conflicts must be resolved locally on your feature branch before submitting a Pull Request.

---

## 4. Commit Message Guidelines

We use clear prefixes for commit messages to keep our history scannable:

* `feat: ...` -> Introducing a new component or CRUD handler.
* `fix: ...` -> Resolving a bug, syntax warnings, or linter warnings.
* `docs: ...` -> Documentation updates (README, walkthrough, guides).
* `style: ...` -> Formatting changes, CSS alignments, theme colors (no logic change).
* `perf: ...` -> Query optimizations or React memoizations.

Example:
```bash
git commit -m "feat: integrate interactive charts to dashboard analytics"
```

---

## 5. Pull Request Protocols

* **Local Verification**: You must run `npm run build` and `npm run lint` locally before submitting a PR.
* **Template Compliance**: Complete all sections of the `pull_request_template.md` (e.g. description, checklist, manual verification steps).
* **Code Review**: PRs must be reviewed and approved by the Repository Owner (`kavy30708-jpg`) before merging into `main`.
