# RestroMind AI – Database Schema Documentation

## 1. Entity Relationship Overview
RestroMind AI uses MySQL 8+ with Eloquent ORM relationships, foreign key constraints, indexes, unique constraints, and soft deletes.

## 2. Table Definitions

### 1. `restaurants`
- `id` (PK, BigInt)
- `name` (String), `slug` (Unique String), `logo_url` (String, nullable)
- `email`, `phone`, `address`, `city`, `state`, `gst_number`, `currency`, `timezone`, `opening_time`, `closing_time`
- `is_active` (Boolean), `timestamps()`, `softDeletes()`

### 2. `users`
- `id` (PK), `restaurant_id` (FK ➔ `restaurants.id`)
- `name`, `email` (Unique), `phone`, `password`, `role` (`SUPER_ADMIN`, `RESTAURANT_OWNER`, `MANAGER`, `CASHIER`, `KITCHEN_STAFF`, `WAITER`)
- `avatar_url`, `remember_token`, `timestamps()`, `softDeletes()`

### 3. `branches`
- `id` (PK), `restaurant_id` (FK), `manager_id` (FK ➔ `users.id`)
- `name`, `city`, `address`, `phone`, `is_active`, `timestamps()`, `softDeletes()`

### 4. `categories`
- `id` (PK), `restaurant_id` (FK), `name`, `slug` (Unique per restaurant), `description`, `image_url`, `is_active`, `sort_order`, `timestamps()`, `softDeletes()`

### 5. `menu_items`
- `id` (PK), `restaurant_id` (FK), `category_id` (FK), `name`, `description`, `price`, `image_url`, `is_available`, `is_veg`, `is_featured`, `spicy_level`, `preparation_time`, `timestamps()`, `softDeletes()`

### 6. `suppliers`
- `id` (PK), `restaurant_id` (FK), `name`, `company`, `phone`, `email`, `gst_number`, `address`, `city`, `status`, `timestamps()`, `softDeletes()`

### 7. `inventory_items`
- `id` (PK), `restaurant_id` (FK), `supplier_id` (FK), `name`, `category`, `quantity`, `unit`, `purchase_price`, `selling_price`, `min_stock`, `current_stock`, `expiry_date`, `status`, `timestamps()`, `softDeletes()`

### 8. `customers`
- `id` (PK), `restaurant_id` (FK), `name`, `phone`, `email`, `address`, `total_orders`, `total_spending`, `loyalty_points`, `timestamps()`, `softDeletes()`

### 9. `orders`
- `id` (PK), `restaurant_id` (FK), `branch_id` (FK), `customer_id` (FK), `table_id` (FK)
- `order_number` (Unique), `order_type`, `status`, `payment_status`, `payment_method`, `subtotal`, `tax`, `gst_amount`, `discount`, `total_amount`, `notes`, `timestamps()`, `softDeletes()`

### 10. `order_items`
- `id` (PK), `order_id` (FK), `menu_item_id` (FK), `item_name`, `quantity`, `unit_price`, `subtotal`, `timestamps()`

### 11. `invoices`
- `id` (PK), `restaurant_id` (FK), `order_id` (FK), `invoice_number` (Unique), `subtotal`, `gst_amount`, `tax_amount`, `discount_amount`, `grand_total`, `payment_method`, `payment_status`, `issued_at`, `timestamps()`

### 12. `tables`
- `id` (PK), `restaurant_id` (FK), `branch_id` (FK), `table_number`, `name`, `capacity`, `qr_code`, `status`, `timestamps()`, `softDeletes()`

### 13. `reservations`
- `id` (PK), `restaurant_id` (FK), `customer_id` (FK), `table_id` (FK), `customer_name`, `customer_phone`, `customer_email`, `persons`, `date`, `time`, `status`, `notes`, `timestamps()`, `softDeletes()`

### 14. `employees`
- `id` (PK), `restaurant_id` (FK), `branch_id` (FK), `full_name`, `email`, `phone`, `role`, `salary`, `joining_date`, `performance_score`, `status`, `timestamps()`, `softDeletes()`

### 15. `attendances`
- `id` (PK), `employee_id` (FK), `date`, `clock_in`, `clock_out`, `status`, `timestamps()`

### 16. `leaves`
- `id` (PK), `employee_id` (FK), `start_date`, `end_date`, `reason`, `status`, `timestamps()`

### 17. `sales`
- `id` (PK), `restaurant_id` (FK), `branch_id` (FK), `order_id` (FK), `date`, `amount`, `gst_collected`, `net_profit`, `timestamps()`

### 18. `expenses`
- `id` (PK), `restaurant_id` (FK), `branch_id` (FK), `title`, `category`, `amount`, `date`, `notes`, `timestamps()`
