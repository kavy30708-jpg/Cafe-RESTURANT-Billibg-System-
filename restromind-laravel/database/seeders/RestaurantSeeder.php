<?php

namespace Database\Seeders;

use App\Models\Restaurant;
use App\Models\User;
use App\Models\Branch;
use App\Models\Category;
use App\Models\MenuItem;
use App\Models\Supplier;
use App\Models\InventoryItem;
use App\Models\Customer;
use App\Models\Table;
use App\Models\Employee;
use App\Models\Order;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class RestaurantSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Create Restaurant (Indian Bistro)
        $restaurant = Restaurant::create([
            'name' => 'RestroMind Indian Bistro & Cafe',
            'slug' => 'restromind-indian-bistro',
            'logo_url' => 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=150',
            'description' => 'Authentic Indian Cafe, Snacks & Smart Kitchen Ecosystem',
            'email' => 'contact@restromind.cafe',
            'phone' => '+91 98765 43210',
            'address' => '101 S.G. Highway, Bodakdev',
            'city' => 'Ahmedabad',
            'state' => 'Gujarat',
            'gst_number' => '24AAACR1234A1Z5',
            'currency' => 'INR',
            'timezone' => 'Asia/Kolkata',
            'opening_time' => '08:00',
            'closing_time' => '23:00',
            'is_active' => true,
        ]);

        // 2. Create Owner & Manager Users
        $owner = User::create([
            'restaurant_id' => $restaurant->id,
            'name' => 'Alexander Wright',
            'email' => 'owner@restromind.cafe',
            'phone' => '+91 98765 43210',
            'password' => Hash::make('password123'),
            'role' => 'RESTAURANT_OWNER',
        ]);

        $manager = User::create([
            'restaurant_id' => $restaurant->id,
            'name' => 'Rajesh Sharma',
            'email' => 'manager@restromind.cafe',
            'phone' => '+91 98765 43211',
            'password' => Hash::make('password123'),
            'role' => 'MANAGER',
        ]);

        // 3. Create Branch
        $branchMain = Branch::create([
            'restaurant_id' => $restaurant->id,
            'name' => 'Bodakdev Flagship Branch',
            'city' => 'Ahmedabad',
            'address' => '101 S.G. Highway, Bodakdev',
            'phone' => '+91 98765 43212',
            'manager_id' => $manager->id,
            'is_active' => true,
        ]);

        // 4. Create Categories
        $catBeverages = Category::create([
            'restaurant_id' => $restaurant->id,
            'name' => 'Chai & Cold Beverages',
            'slug' => 'chai-beverages',
            'description' => 'Masala chai, artisan cold coffee, and refreshing mocktails',
            'is_active' => true,
            'sort_order' => 1,
        ]);

        $catSnacks = Category::create([
            'restaurant_id' => $restaurant->id,
            'name' => 'Indian Snacks & Fast Food',
            'slug' => 'indian-snacks',
            'description' => 'Samosa, Maggi, Pav Bhaji, Sandwiches & Fries',
            'is_active' => true,
            'sort_order' => 2,
        ]);

        $catSouth = Category::create([
            'restaurant_id' => $restaurant->id,
            'name' => 'South & North Indian Specials',
            'slug' => 'indian-specials',
            'description' => 'Crispy Dosa, Paneer Tikka & Tandoori Starters',
            'is_active' => true,
            'sort_order' => 3,
        ]);

        $catDesserts = Category::create([
            'restaurant_id' => $restaurant->id,
            'name' => 'Desserts & Sweets',
            'slug' => 'desserts-sweets',
            'description' => 'Brownies, Gulab Jamun & Ice Cream Desserts',
            'is_active' => true,
            'sort_order' => 4,
        ]);

        // 5. Create Indian Menu Items
        $itemChai = MenuItem::create([
            'restaurant_id' => $restaurant->id,
            'category_id' => $catBeverages->id,
            'name' => 'Desi Masala Chai',
            'description' => 'Traditional aromatic spiced tea brewed with fresh ginger & cardamom',
            'price' => 20.00,
            'is_available' => true,
            'is_veg' => true,
            'is_featured' => true,
            'spicy_level' => 'MILD',
            'preparation_time' => 5,
        ]);

        $itemCoffee = MenuItem::create([
            'restaurant_id' => $restaurant->id,
            'category_id' => $catBeverages->id,
            'name' => 'Cold Coffee with Ice Cream',
            'description' => 'Rich blended espresso coffee topped with chocolate ice cream',
            'price' => 80.00,
            'is_available' => true,
            'is_veg' => true,
            'is_featured' => true,
            'spicy_level' => 'NONE',
            'preparation_time' => 7,
        ]);

        $itemMaggi = MenuItem::create([
            'restaurant_id' => $restaurant->id,
            'category_id' => $catSnacks->id,
            'name' => 'Butter Cheese Masala Maggi',
            'description' => 'Classic noodles cooked with veggies, butter & grated cheese',
            'price' => 60.00,
            'is_available' => true,
            'is_veg' => true,
            'is_featured' => true,
            'spicy_level' => 'MILD',
            'preparation_time' => 10,
        ]);

        $itemSamosa = MenuItem::create([
            'restaurant_id' => $restaurant->id,
            'category_id' => $catSnacks->id,
            'name' => 'Crispy Punjabi Samosa (2 Pcs)',
            'description' => 'Golden fried pastry stuffed with spiced potato & green peas',
            'price' => 30.00,
            'is_available' => true,
            'is_veg' => true,
            'is_featured' => true,
            'spicy_level' => 'MEDIUM',
            'preparation_time' => 5,
        ]);

        $itemPaneerTikka = MenuItem::create([
            'restaurant_id' => $restaurant->id,
            'category_id' => $catSouth->id,
            'name' => 'Tandoori Paneer Tikka',
            'description' => 'Marinated cottage cheese cubes roasted in tandoor with mint chutney',
            'price' => 220.00,
            'is_available' => true,
            'is_veg' => true,
            'is_featured' => true,
            'spicy_level' => 'HOT',
            'preparation_time' => 20,
        ]);

        $itemPaneerPizza = MenuItem::create([
            'restaurant_id' => $restaurant->id,
            'category_id' => $catSnacks->id,
            'name' => 'Paneer Tikka Butter Pizza',
            'description' => 'Hand-tossed crust with makhani sauce, spiced paneer & mozzarella',
            'price' => 280.00,
            'is_available' => true,
            'is_veg' => true,
            'is_featured' => true,
            'spicy_level' => 'MEDIUM',
            'preparation_time' => 18,
        ]);

        $itemBurger = MenuItem::create([
            'restaurant_id' => $restaurant->id,
            'category_id' => $catSnacks->id,
            'name' => 'Crispy Veg Cheese Burger',
            'description' => 'Aloo patty, melted cheese slice, lettuce & mayo in toasted bun',
            'price' => 110.00,
            'is_available' => true,
            'is_veg' => true,
            'is_featured' => false,
            'spicy_level' => 'MILD',
            'preparation_time' => 12,
        ]);

        $itemDosa = MenuItem::create([
            'restaurant_id' => $restaurant->id,
            'category_id' => $catSouth->id,
            'name' => 'Butter Masala Dosa',
            'description' => 'Thin crispy rice crepe filled with potato masala, sambar & chutney',
            'price' => 120.00,
            'is_available' => true,
            'is_veg' => true,
            'is_featured' => true,
            'spicy_level' => 'MEDIUM',
            'preparation_time' => 15,
        ]);

        $itemPavBhaji = MenuItem::create([
            'restaurant_id' => $restaurant->id,
            'category_id' => $catSnacks->id,
            'name' => 'Mumbai Special Pav Bhaji',
            'description' => 'Spiced vegetable curry garnished with butter, served with 2 butter pavs',
            'price' => 140.00,
            'is_available' => true,
            'is_veg' => true,
            'is_featured' => true,
            'spicy_level' => 'HOT',
            'preparation_time' => 12,
        ]);

        $itemSandwich = MenuItem::create([
            'restaurant_id' => $restaurant->id,
            'category_id' => $catSnacks->id,
            'name' => 'Bombay Veg Club Sandwich',
            'description' => 'Triple decker grilled sandwich with cucumber, tomato, cheese & chutney',
            'price' => 90.00,
            'is_available' => true,
            'is_veg' => true,
            'is_featured' => false,
            'spicy_level' => 'MILD',
            'preparation_time' => 10,
        ]);

        $itemMomos = MenuItem::create([
            'restaurant_id' => $restaurant->id,
            'category_id' => $catSnacks->id,
            'name' => 'Steamed Veg Momos (8 Pcs)',
            'description' => 'Steamed dumplings packed with minced veggies & red chilli dip',
            'price' => 100.00,
            'is_available' => true,
            'is_veg' => true,
            'is_featured' => true,
            'spicy_level' => 'HOT',
            'preparation_time' => 15,
        ]);

        $itemFries = MenuItem::create([
            'restaurant_id' => $restaurant->id,
            'category_id' => $catSnacks->id,
            'name' => 'Peri Peri Potato Fries',
            'description' => 'Crispy french fries tossed in spicy peri-peri seasoning',
            'price' => 110.00,
            'is_available' => true,
            'is_veg' => true,
            'is_featured' => false,
            'spicy_level' => 'HOT',
            'preparation_time' => 8,
        ]);

        $itemBrownie = MenuItem::create([
            'restaurant_id' => $restaurant->id,
            'category_id' => $catDesserts->id,
            'name' => 'Sizzling Brownie with Ice Cream',
            'description' => 'Warm chocolate fudge brownie served with vanilla ice cream & hot fudge',
            'price' => 150.00,
            'is_available' => true,
            'is_veg' => true,
            'is_featured' => true,
            'spicy_level' => 'NONE',
            'preparation_time' => 10,
        ]);

        $itemMojito = MenuItem::create([
            'restaurant_id' => $restaurant->id,
            'category_id' => $catBeverages->id,
            'name' => 'Fresh Mint Virgin Mojito',
            'description' => 'Refreshing cooler with fresh mint, lime juice & sparkling soda',
            'price' => 120.00,
            'is_available' => true,
            'is_veg' => true,
            'is_featured' => true,
            'spicy_level' => 'NONE',
            'preparation_time' => 5,
        ]);

        // 6. Create Supplier & Inventory
        $supplierFarms = Supplier::create([
            'restaurant_id' => $restaurant->id,
            'name' => 'Ramesh Patel',
            'company' => 'Amul Dairy & Spices India Ltd',
            'phone' => '+91 98980 11223',
            'email' => 'supplies@amuldairy.com',
            'gst_number' => '24AAAAA0000A1Z5',
            'address' => 'Anand Highway',
            'city' => 'Anand',
            'status' => 'ACTIVE',
        ]);

        InventoryItem::create([
            'restaurant_id' => $restaurant->id,
            'supplier_id' => $supplierFarms->id,
            'name' => 'Amul Processed Cheese Block',
            'category' => 'Dairy',
            'quantity' => 15.0,
            'unit' => 'kg',
            'purchase_price' => 380.00,
            'selling_price' => 500.00,
            'min_stock' => 20.00,
            'current_stock' => 15.0,
            'expiry_date' => now()->addDays(30),
            'status' => 'LOW_STOCK',
        ]);

        // 7. Create Customer & Tables
        $customerPriya = Customer::create([
            'restaurant_id' => $restaurant->id,
            'name' => 'Priya Mehta',
            'phone' => '+91 98250 99887',
            'email' => 'priya@mehta.com',
            'address' => 'Navrangpura, Ahmedabad',
            'total_orders' => 5,
            'total_spending' => 1250.00,
            'loyalty_points' => 125,
        ]);

        $table1 = Table::create([
            'restaurant_id' => $restaurant->id,
            'branch_id' => $branchMain->id,
            'table_number' => 'T-01',
            'name' => 'Family Booth 1',
            'capacity' => 4,
            'qr_code' => 'https://restromind.ai/dinein?table=T-01',
            'status' => 'AVAILABLE',
        ]);

        // 8. Create Demo Orders
        $order1 = Order::create([
            'restaurant_id' => $restaurant->id,
            'branch_id' => $branchMain->id,
            'customer_id' => $customerPriya->id,
            'table_id' => $table1->id,
            'order_number' => 'ORD-9842',
            'order_type' => 'DINE_IN',
            'status' => 'COMPLETED',
            'payment_status' => 'PAID',
            'payment_method' => 'UPI',
            'subtotal' => 500.00,
            'gst_amount' => 25.00,
            'discount' => 0.00,
            'total_amount' => 525.00,
        ]);

        $order1->items()->create([
            'menu_item_id' => $itemPaneerPizza->id,
            'item_name' => $itemPaneerPizza->name,
            'quantity' => 1,
            'unit_price' => $itemPaneerPizza->price,
            'subtotal' => 280.00,
        ]);

        $order1->items()->create([
            'menu_item_id' => $itemPavBhaji->id,
            'item_name' => $itemPavBhaji->name,
            'quantity' => 1,
            'unit_price' => $itemPavBhaji->price,
            'subtotal' => 140.00,
        ]);

        $order1->items()->create([
            'menu_item_id' => $itemMojito->id,
            'item_name' => $itemMojito->name,
            'quantity' => 1,
            'unit_price' => $itemMojito->price,
            'subtotal' => 120.00,
        ]);

        // 9. Create Demo Audit Logs
        \App\Models\AuditLog::create([
            'user_id' => $owner->id,
            'action' => 'ESTABLISH_RESTAURANT',
            'details' => 'Workspace initialized for RestroMind Indian Bistro',
            'ip_address' => '127.0.0.1',
        ]);

        \App\Models\AuditLog::create([
            'user_id' => $owner->id,
            'action' => 'CREATE_BRANCH',
            'details' => 'Created Bodakdev Flagship Branch outlet',
            'ip_address' => '127.0.0.1',
        ]);

        \App\Models\AuditLog::create([
            'user_id' => $owner->id,
            'action' => 'CREATE_MENU_ITEM',
            'details' => 'Added dish "Tandoori Paneer Tikka"',
            'ip_address' => '127.0.0.1',
        ]);
    }
}
