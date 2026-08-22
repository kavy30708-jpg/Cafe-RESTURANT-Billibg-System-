# RestroMind AI – PHPUnit Test Suite Report

## 1. Overview
The Laravel application includes a PHPUnit feature test suite covering multi-tenant security isolation and server-side AI services.

## 2. Test Cases Implemented

### `Tests\Feature\RestaurantIsolationTest`
1. `test_restaurant_owner_can_only_access_their_own_orders`: Validates that user accounts logged into Restaurant A cannot see orders belonging to Restaurant B.
2. `test_inventory_items_are_scoped_strictly_to_restaurant_id`: Validates database queries for inventory items enforce strict `restaurant_id` filtering.

### `Tests\Feature\AIServiceTest`
1. `test_ai_service_returns_structured_fallback_when_api_key_is_unconfigured`: Verifies that AI services return clean fallback telemetry when `AI_API_KEY` is not configured.
2. `test_ai_sales_forecast_computes_confidence_score_and_disclaimer`: Verifies sales demand forecasting outputs 7-day revenue estimates, confidence percentages, and disclaimer labels.

## 3. How to Run Tests
```bash
cd restromind-laravel
php artisan test
```
