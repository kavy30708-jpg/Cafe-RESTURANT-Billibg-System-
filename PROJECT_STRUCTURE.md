# RestroMind AI - Project Architecture & Directory Layout

This document outlines the codebase layout, module boundaries, and file locations for the RestroMind AI application.

---

## Directory Tree Map

```
restromind-ai/
├── .github/                      # GitHub workflows, issues, and PR templates
├── app/                          # Next.js App Router root folder
│   ├── auth/                     # Authentication views & route endpoints
│   │   ├── callback/             # Supabase OAuth handlers
│   │   ├── forgot-password/      # Password reset request screen
│   │   ├── login/                # Sign-in portal (form client)
│   │   └── register/             # User sign-up form
│   ├── dashboard/                # Main SaaS administration panel
│   │   ├── branches/             # Multi-tenant branch CRUD management
│   │   ├── categories/           # Food category administration
│   │   ├── menu/                 # Interactive menu grid & CRUD details
│   │   └── profile/              # Restaurant parameters config
│   ├── globals.css               # Core CSS & glassmorphism theme tokens
│   ├── layout.tsx                # Master page layout (HTML/metadata/font wrappers)
│   └── page.tsx                  # Landing route redirector
├── components/                   # Reusable UI component modules
│   ├── providers/                # React context providers (e.g. Toaster)
│   └── ui/                       # Base components (buttons, cards, inputs)
├── lib/                          # Database connection and helper layers
│   ├── actions/                  # Next.js server actions (CRUD controllers)
│   │   ├── analytics.ts          # Metrics aggregation query action
│   │   ├── audit.ts              # System activity log tracing action
│   │   ├── branch.ts             # Branch CRUD controllers
│   │   ├── category.ts           # Category CRUD controllers
│   │   ├── menu.ts               # Menu items CRUD controllers
│   │   ├── profile.ts            # Restaurant profile CRUD controllers
│   │   └── seed.ts               # Auto-seeding demonstration content seeder
│   ├── store/                    # Zustand state management layers
│   ├── supabase/                 # Supabase client/server initializers
│   ├── prisma.ts                 # Prisma connection pooler instance
│   ├── restaurant.ts             # Active restaurant validation helpers
│   └── utils.ts                  # Core style utility connectors
├── prisma/                       # Database ORM settings
│   └── schema.prisma             # PostgreSQL schemas mapping tables
├── public/                       # Static public asset storage (icons, assets)
├── next.config.ts                # Next.js configuration rules
├── postcss.config.js             # PostCSS compiling rules
├── tailwind.config.js            # Tailwind theme tokens and layouts
└── tsconfig.json                 # TypeScript rules and aliases
```

---

## Key Modules & Files

### 1. Database Schema
* **File**: `prisma/schema.prisma`
* Defines table relationships (`User`, `Restaurant`, `Branch`, `Category`, `MenuItem`, `AuditLog`). Ensure this matches Supabase migrations.

### 2. State & Auth Helpers
* **Supabase Client**: `lib/supabase/client.ts` (browser operations)
* **Supabase Server**: `lib/supabase/server.ts` (middleware/actions context)
* **Authentication Stores**: `lib/store/useAuthStore.ts` (Zustand state caching)

### 3. Server Actions & Business Logic
* Found inside `lib/actions/`. These actions run on the server side (protected by Supabase authorization) and execute write operations to PostgreSQL via Prisma.
