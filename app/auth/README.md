# RestroMind AI - Authentication & Session Architecture

This directory contains the user authentication views, state stores, and session middleware handlers for RestroMind AI.

---

## 1. Authentication Flow

RestroMind AI implements a hybrid authentication architecture combining **Supabase Auth** (session tokens) and **Prisma ORM** (relational profiles).

```
┌────────────────────────────────────────────────────────┐
│                     Client Browser                     │
│    Submits Login Form (Zod validated, Email trimmed)   │
└───────────┬────────────────────────────────────────────┘
            │
            ▼ (loginAction Server Action)
┌────────────────────────────────────────────────────────┐
│                 Supabase Authenticator                 │
│      Validates email and password credentials.         │
└───────────┬────────────────────────────────────────────┘
            │ (On Success)
            ▼
┌────────────────────────────────────────────────────────┐
│                   PostgreSQL database                  │
│     Prisma queries/creates User profile matching       │
│     the authenticated Supabase ID.                     │
└───────────┬────────────────────────────────────────────┘
            │ (On Success)
            ▼
┌────────────────────────────────────────────────────────┐
│                     Zustand Store                      │
│     Saves profile to Zustand and serializes session    │
│     to LocalStorage using the persist middleware.      │
└────────────────────────────────────────────────────────┘
```

---

## 2. Redirection and Middleware (`middleware.ts`)

To protect routes and optimize loading speeds:
1. **Protected Paths**: The `/dashboard` prefix is guarded. If no session cookie exists, the middleware redirects to `/auth/login?next=<path>` to preserve bookmark navigation links.
2. **Guest Paths**: Authenticated users visiting `/auth/login` or `/auth/register` are automatically redirected to `/dashboard`.
3. **Double Redirection Guard (`app/page.tsx`)**: The landing root `/` checks user status directly on the server to dispatch them to either `/dashboard` or `/auth/login` in a single request.

---

## 3. Directory Layout & Module Components
* `actions.ts`: Login, register, forgot-password, and logout server actions.
* `callback/`: Route handler to capture Supabase callback tokens (e.g. password resets).
* `login/`, `register/`, `forgot-password/`: Next.js page components with Zod validation.
* `lib/supabase/auth-helpers.ts`: Translation helpers for user-friendly error display.
