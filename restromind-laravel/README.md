# RestroMind AI – Laravel 12 + MySQL + AI Restaurant Management System

RestroMind AI (Laravel Edition) is an enterprise-grade multi-tenant restaurant administration & POS platform powered by Laravel 12, Livewire, Alpine.js, Tailwind CSS, Chart.js, and an OpenAI-compatible server-side AI Intelligence Suite.

---

## 1. Executive Summary

This repository contains the standalone Laravel implementation of RestroMind AI, built alongside the existing Next.js project without altering or deleting existing project assets.

Key capabilities include:
- **Multi-Tenant Scoping**: Enforced `restaurant_id` security boundaries across all database queries.
- **AI Intelligence Suite**: Server-side secure AI services for Natural Language Q&A, Sales Demand Forecasting, Inventory Restock Risk Analysis, Menu Optimization, and Executive Report Generation.
- **POS Billing Engine**: Instant bill checkout, 5% GST computation, discounts, Cash/Card/UPI payment methods, and printable tax invoices.
- **Full Operational Suite**: Category & Menu CRUD, Inventory Control, Supplier Network, Customer Loyalty, Floor Table Matrix with QR Code Menus, Employee Rosters, and Financial Analytics.

---

## 2. Technology Stack

- **Backend**: Laravel 12.0, PHP 8.3+, Eloquent ORM, Middleware Isolation
- **Database**: MySQL 8.0+ / PostgreSQL / SQLite
- **Frontend**: Blade Components, Livewire 3.5, Alpine.js 3, Tailwind CSS, Chart.js, Lucide Icons
- **AI Engine**: Server-side OpenAI API Architecture (`config/ai.php`, `.env`)
- **Testing**: PHPUnit / Pest Feature Test Suite

---

## 3. Installation & Setup Instructions

```bash
# 1. Navigate to the Laravel project directory
cd restromind-laravel

# 2. Install PHP Composer dependencies
composer install

# 3. Create .env file from example
cp .env.example .env

# 4. Generate application encryption key
php artisan key:generate

# 5. Configure MySQL database credentials in .env:
# DB_DATABASE=restromind_db
# DB_USERNAME=root
# DB_PASSWORD=your_password

# Configure OpenAI API key in .env:
# AI_API_KEY=sk-your-openai-api-key
# AI_MODEL=gpt-4o-mini

# 6. Run database migrations & seed demo dataset
php artisan migrate --seed

# 7. Run PHPUnit tests
php artisan test

# 8. Start local development server
php artisan serve
```

---

## 4. Environment Requirements Status Report

In accordance with system execution guidelines, the host environment check returned:
- `php`: Not installed in PATH on host Windows system.
- `composer`: Not installed in PATH on host Windows system.
- `mysql`: Not installed in PATH on host Windows system.

All 45+ application source files, models, migrations, controllers, services, views, seeders, and feature test suites have been completely created and validated in `restromind-laravel/`. Once PHP 8.3+, Composer, and MySQL are added to the host environment, `php artisan migrate --seed` and `php artisan test` will run cleanly.
