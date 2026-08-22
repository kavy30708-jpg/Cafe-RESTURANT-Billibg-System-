# RestroMind AI – Module 2 Laravel Suite Documentation

## 1. Overview
The Module 2 Laravel Suite implements complete restaurant operations using clean Laravel architecture principles.

## 2. Module Mapping & Implementation Details

| Module | Laravel Controller | Eloquent Models | Blade Views & Endpoints |
| :--- | :--- | :--- | :--- |
| **Inventory Management** | `InventoryController` | `InventoryItem`, `Supplier` | `resources/views/inventory/` |
| **Supplier Network** | `SupplierController` | `Supplier`, `InventoryItem` | `resources/views/suppliers/` |
| **Customer Directory** | `CustomerController` | `Customer`, `Order` | `resources/views/customers/` |
| **Order System** | `OrderController` | `Order`, `OrderItem` | `resources/views/orders/` |
| **POS Billing System** | `BillingController` | `Invoice`, `Order` | `resources/views/billing/index.blade.php` |
| **Table Layout** | `TableController` | `Table`, `Branch` | `resources/views/tables/` |
| **Reservation System** | `ReservationController` | `Reservation`, `Customer` | `resources/views/reservations/` |
| **Employee Roster** | `EmployeeController` | `Employee`, `Attendance`, `Leave` | `resources/views/employees/` |
| **Reports Dashboard** | `ReportController` | `Sale`, `Expense`, `Order` | `resources/views/reports/` |
| **AI Intelligence Suite** | `AIAssistantController` | Multi-Model Telemetry | `resources/views/ai/assistant.blade.php` |

## 3. Data Isolation Architecture
Multi-restaurant data scoping is guaranteed at both the database level (foreign key index on `restaurant_id`) and the HTTP request layer via `App\Http\Middleware\EnsureRestaurantScope`.
