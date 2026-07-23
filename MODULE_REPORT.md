# RestroMind AI - Module Ownership Report

This report outlines the structural organization of RestroMind AI's codebase, allocating every project file to a specific team member and feature module.

---

## 1. Ownership Summary

| Module | Owner | Branch | Files Owned |
| :--- | :--- | :--- | :--- |
| **Module 1: Auth & Database** | Member 1 (`vaidikpatel178@gmail.com`) | `feature/auth-database` | Schema configurations, Supabase wrappers, auth forms, session cookies |
| **Module 2: Dashboard & UI** | Member 3 (`nishitprajapati171@gmail.com`) | `feature/dashboard-ui` | Recharts grids, page layouts, global styling system, base buttons/cards |
| **Module 3: Operations CRUD** | Member 4 (`patelsubh2008@gmail.com`) | `feature/restaurant-crud` | CRUD action models, validation forms, search controllers, seeder content |
| **Module 4: Integration & Test** | Owner (`kavy30708-jpg`) | `feature/testing-performance` | Config rules, audit logging handlers, project guidelines, layout templates |

---

## 2. File Ownership Directory

### 👤 Module 1: Auth & Database (Member 2)
* `prisma/schema.prisma`
* `lib/prisma.ts`
* `lib/restaurant.ts`
* `lib/supabase/client.ts`
* `lib/supabase/server.ts`
* `lib/supabase/middleware.ts`
* `lib/store/useAuthStore.ts`
* `lib/validations/auth.ts`
* `middleware.ts`
* `app/auth/actions.ts`
* `app/auth/callback/route.ts`
* `app/auth/forgot-password/page.tsx`
* `app/auth/login/page.tsx`
* `app/auth/register/page.tsx`

### 👤 Module 2: Dashboard & UI (Member 3)
* `app/globals.css`
* `app/page.tsx`
* `app/dashboard/layout.tsx`
* `app/dashboard/page.tsx`
* `app/dashboard/sidebar-client.tsx`
* `app/dashboard/analytics-dashboard.tsx`
* `lib/actions/analytics.ts`
* `components/providers/toaster-provider.tsx`
* `components/ui/button.tsx`
* `components/ui/card.tsx`
* `components/ui/input.tsx`
* `components/ui/label.tsx`
* `components/ui/ui-helpers.tsx`

### 👤 Module 3: Operations CRUD (Member 4)
* `lib/actions/branch.ts`
* `lib/actions/category.ts`
* `lib/actions/menu.ts`
* `lib/actions/profile.ts`
* `lib/actions/seed.ts`
* `app/dashboard/profile/page.tsx`
* `app/dashboard/profile/profile-form.tsx`
* `app/dashboard/branches/page.tsx`
* `app/dashboard/branches/branch-list.tsx`
* `app/dashboard/categories/page.tsx`
* `app/dashboard/categories/category-list.tsx`
* `app/dashboard/menu/page.tsx`
* `app/dashboard/menu/menu-list.tsx`

### 👤 Module 4: Integration & Documentation (Owner)
* `app/layout.tsx`
* `lib/utils.ts`
* `lib/actions/audit.ts`
* `next.config.ts`
* `postcss.config.js`
* `tailwind.config.js`
* `tsconfig.json`
* `package.json`
* `package-lock.json`
* `README.md`
* `walkthrough.md`
* `CONTRIBUTING.md`
* `CODE_OF_CONDUCT.md`
* `DEVELOPMENT_GUIDE.md`
* `PROJECT_STRUCTURE.md`
* `CHANGELOG.md`
* `MODULE_REPORT.md`
* `DEVELOPMENT_ROADMAP.md`
* `PRESENTATION_REPORT.md`
