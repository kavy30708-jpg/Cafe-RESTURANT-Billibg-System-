<?php

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\User;
use App\Models\Restaurant;
use App\Models\Branch;
use App\Models\Category;
use App\Models\MenuItem;
use App\Models\AuditLog;
use Illuminate\Support\Facades\Hash;

echo "====================================================\n";
echo "RESTROMIND AI - RESTORING OLD MODULE 1 DATA\n";
echo "====================================================\n\n";

$hashedPassword = Hash::make('password123');

// 1. Primary Restaurant Profile
$restaurant = Restaurant::firstOrCreate(
    ['id' => 1],
    [
        'name' => 'RestroMind Cafe & Indian Bistro',
        'slug' => 'restromind-cafe-bistro',
        'logo_url' => 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=150&auto=format&fit=crop&q=60',
        'description' => 'Authentic Indian Cafe, Snacks & Smart Kitchen Ecosystem',
        'email' => 'alexander@restromind.cafe',
        'phone' => '+91 98765 43210',
        'address' => '100 Grand Boulevard, Bodakdev, Ahmedabad',
        'city' => 'Ahmedabad',
        'state' => 'Gujarat',
        'gst_number' => '24AAAAA1111A1Z1',
        'currency' => 'INR',
        'timezone' => 'Asia/Kolkata',
        'opening_time' => '08:00',
        'closing_time' => '23:00',
        'is_active' => true,
    ]
);

$restaurant->update([
    'name' => 'RestroMind Cafe & Indian Bistro',
    'email' => 'alexander@restromind.cafe',
    'phone' => '+91 98765 43210',
    'currency' => 'INR',
    'timezone' => 'Asia/Kolkata',
]);

echo "[RESTORED] Restaurant Profile: {$restaurant->name} (ID: {$restaurant->id})\n";

// 2. Users & Role Accounts
$usersData = [
    ['id' => 1, 'name' => 'Alexander Wright', 'email' => 'owner@restromind.cafe', 'role' => 'RESTAURANT_OWNER', 'phone' => '+91 98765 43210'],
    ['id' => 2, 'name' => 'Rajesh Sharma', 'email' => 'manager@restromind.cafe', 'role' => 'BRANCH_MANAGER', 'phone' => '+91 98765 43211'],
    ['id' => 3, 'name' => 'Kavy Patel', 'email' => 'kavy30708@gmail.com', 'role' => 'RESTAURANT_OWNER', 'phone' => '+91 98765 43212'],
    ['id' => 4, 'name' => 'Vaidik Patel', 'email' => 'vaidikpatel178@gmail.com', 'role' => 'RESTAURANT_OWNER', 'phone' => '+91 98765 43213'],
    ['id' => 5, 'name' => 'Priya Nair', 'email' => 'pos@restromind.cafe', 'role' => 'POS_OPERATOR', 'phone' => '+91 98765 43214'],
    ['id' => 6, 'name' => 'Chef Gordon', 'email' => 'kitchen@restromind.cafe', 'role' => 'KITCHEN_STAFF', 'phone' => '+91 98765 43215'],
];

$restoredUsersCount = 0;
foreach ($usersData as $u) {
    $user = User::updateOrCreate(
        ['email' => $u['email']],
        [
            'restaurant_id' => $restaurant->id,
            'name' => $u['name'],
            'phone' => $u['phone'],
            'password' => $hashedPassword,
            'role' => $u['role'],
        ]
    );
    $restoredUsersCount++;
}
echo "[RESTORED] Total Users: {$restoredUsersCount} accounts\n";

// 3. Branches / Outlets
$branchesData = [
    ['id' => 1, 'name' => 'Bodakdev Flagship Branch', 'city' => 'Ahmedabad', 'state' => 'Gujarat', 'address' => '101 S.G. Highway, Bodakdev', 'phone' => '+91 98765 43210', 'manager_id' => 2, 'is_active' => true],
    ['id' => 2, 'name' => 'City Center Branch', 'city' => 'Mumbai', 'state' => 'Maharashtra', 'address' => '42 Bandra West', 'phone' => '+91 98765 43220', 'manager_id' => 2, 'is_active' => true],
    ['id' => 3, 'name' => 'Express Counter Branch', 'city' => 'Pune', 'state' => 'Maharashtra', 'address' => '12 FC Road', 'phone' => '+91 98765 43230', 'manager_id' => 2, 'is_active' => true],
];

$restoredBranchesCount = 0;
foreach ($branchesData as $b) {
    Branch::updateOrCreate(
        ['id' => $b['id']],
        [
            'restaurant_id' => $restaurant->id,
            'name' => $b['name'],
            'city' => $b['city'],
            'state' => $b['state'],
            'address' => $b['address'],
            'phone' => $b['phone'],
            'manager_id' => $b['manager_id'],
            'is_active' => $b['is_active'],
        ]
    );
    $restoredBranchesCount++;
}
echo "[RESTORED] Total Outlets / Branches: {$restoredBranchesCount} locations\n";

// 4. Menu Categories
$categoriesData = [
    ['id' => 1, 'name' => 'Chai & Beverages', 'slug' => 'chai-beverages', 'description' => 'Traditional Indian chai, hot teas, cold coffee, and fresh coolers', 'image_url' => 'https://images.unsplash.com/photo-1541167760496-1628856ab772?w=400&auto=format&fit=crop&q=60', 'sort_order' => 1, 'is_active' => true],
    ['id' => 2, 'name' => 'Indian Snacks & Street Food', 'slug' => 'indian-snacks', 'description' => 'Crispy samosas, pav bhaji, rolls, and quick street snacks', 'image_url' => 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400&auto=format&fit=crop&q=60', 'sort_order' => 2, 'is_active' => true],
    ['id' => 3, 'name' => 'South & North Indian Specials', 'slug' => 'indian-specials', 'description' => 'Tandoori paneer tikka, butter dosa, and specialty curries', 'image_url' => 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&auto=format&fit=crop&q=60', 'sort_order' => 3, 'is_active' => true],
    ['id' => 4, 'name' => 'Desserts & Sweets', 'slug' => 'desserts-sweets', 'description' => 'Sizzling brownies, ice creams, and traditional sweets', 'image_url' => 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=400&auto=format&fit=crop&q=60', 'sort_order' => 4, 'is_active' => true],
    ['id' => 5, 'name' => 'Artisanal Pizza & Burgers', 'slug' => 'pizza-burgers', 'description' => 'Oven-fired pizzas with fresh mozzarella and gourmet smash burgers', 'image_url' => 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&auto=format&fit=crop&q=60', 'sort_order' => 5, 'is_active' => true],
];

$restoredCategoriesCount = 0;
foreach ($categoriesData as $c) {
    Category::updateOrCreate(
        ['id' => $c['id']],
        [
            'restaurant_id' => $restaurant->id,
            'name' => $c['name'],
            'slug' => $c['slug'],
            'description' => $c['description'],
            'image_url' => $c['image_url'],
            'sort_order' => $c['sort_order'],
            'is_active' => $c['is_active'],
        ]
    );
    $restoredCategoriesCount++;
}
echo "[RESTORED] Total Categories: {$restoredCategoriesCount} divisions\n";

// 5. Menu Items
$itemsData = [
    ['id' => 1, 'category_id' => 1, 'name' => 'Desi Masala Chai', 'description' => 'Steaming hot ginger cardamom Indian tea', 'price' => 20.00, 'is_veg' => true, 'is_available' => true, 'is_featured' => true, 'image_url' => 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=300&auto=format&fit=crop&q=60'],
    ['id' => 2, 'category_id' => 1, 'name' => 'Cold Coffee with Ice Cream', 'description' => 'Rich blended cold coffee topped with vanilla gelato', 'price' => 80.00, 'is_veg' => true, 'is_available' => true, 'is_featured' => true, 'image_url' => 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=300&auto=format&fit=crop&q=60'],
    ['id' => 3, 'category_id' => 2, 'name' => 'Butter Cheese Masala Maggi', 'description' => 'Classic hot noodles tossed with melted Amul cheese and spices', 'price' => 60.00, 'is_veg' => true, 'is_available' => true, 'is_featured' => false, 'image_url' => 'https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?w=300&auto=format&fit=crop&q=60'],
    ['id' => 4, 'category_id' => 2, 'name' => 'Crispy Punjabi Samosa (2 Pcs)', 'description' => 'Gold fried potato pea stuffed pastries with mint tamarind chutney', 'price' => 30.00, 'is_veg' => true, 'is_available' => true, 'is_featured' => true, 'image_url' => 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=300&auto=format&fit=crop&q=60'],
    ['id' => 5, 'category_id' => 3, 'name' => 'Tandoori Paneer Tikka', 'description' => 'Charcoal roasted cottage cheese cubes marinated in spiced yogurt', 'price' => 220.00, 'is_veg' => true, 'is_available' => true, 'is_featured' => true, 'image_url' => 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=300&auto=format&fit=crop&q=60'],
    ['id' => 6, 'category_id' => 5, 'name' => 'Paneer Tikka Butter Pizza', 'description' => 'Hand-tossed pizza topped with paneer tikka, makhani gravy, and mozzarella', 'price' => 280.00, 'is_veg' => true, 'is_available' => true, 'is_featured' => true, 'image_url' => 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=300&auto=format&fit=crop&q=60'],
    ['id' => 7, 'category_id' => 5, 'name' => 'Crispy Veg Cheese Burger', 'description' => 'Herb potato patty, cheddar slice, and tangy thousand island sauce', 'price' => 110.00, 'is_veg' => true, 'is_available' => true, 'is_featured' => false, 'image_url' => 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=300&auto=format&fit=crop&q=60'],
    ['id' => 8, 'category_id' => 3, 'name' => 'Butter Masala Dosa', 'description' => 'Crispy fermented rice crepe filled with potato masala and coconut chutney', 'price' => 120.00, 'is_veg' => true, 'is_available' => true, 'is_featured' => false, 'image_url' => 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=300&auto=format&fit=crop&q=60'],
    ['id' => 9, 'category_id' => 2, 'name' => 'Mumbai Special Pav Bhaji', 'description' => 'Mashed vegetable gravy served with buttered soft pav buns', 'price' => 140.00, 'is_veg' => true, 'is_available' => true, 'is_featured' => true, 'image_url' => 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=300&auto=format&fit=crop&q=60'],
    ['id' => 10, 'category_id' => 2, 'name' => 'Bombay Veg Club Sandwich', 'description' => 'Triple decker grilled sandwich with cucumber, tomato, beetroot, and cheese', 'price' => 90.00, 'is_veg' => true, 'is_available' => true, 'is_featured' => false, 'image_url' => 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=300&auto=format&fit=crop&q=60'],
    ['id' => 11, 'category_id' => 2, 'name' => 'Steamed Veg Momos (8 Pcs)', 'description' => 'Darjeeling style vegetable stuffed dumplings with red chili garlic chutney', 'price' => 100.00, 'is_veg' => true, 'is_available' => true, 'is_featured' => false, 'image_url' => 'https://images.unsplash.com/photo-1625220194771-7ebdea0b70b9?w=300&auto=format&fit=crop&q=60'],
    ['id' => 12, 'category_id' => 2, 'name' => 'Peri Peri Potato Fries', 'description' => 'Crispy golden fries tossed in spicy peri peri seasoning', 'price' => 110.00, 'is_veg' => true, 'is_available' => true, 'is_featured' => false, 'image_url' => 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=300&auto=format&fit=crop&q=60'],
    ['id' => 13, 'category_id' => 4, 'name' => 'Sizzling Brownie with Ice Cream', 'description' => 'Hot chocolate brownie on a sizzler plate topped with cold vanilla ice cream', 'price' => 150.00, 'is_veg' => true, 'is_available' => true, 'is_featured' => true, 'image_url' => 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=300&auto=format&fit=crop&q=60'],
    ['id' => 14, 'category_id' => 1, 'name' => 'Fresh Mint Virgin Mojito', 'description' => 'Refreshing lime, fresh mint, and sparkling soda cooler', 'price' => 120.00, 'is_veg' => true, 'is_available' => true, 'is_featured' => false, 'image_url' => 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=300&auto=format&fit=crop&q=60'],
    ['id' => 15, 'category_id' => 5, 'name' => 'Truffle Mushroom Pizza', 'description' => 'White sauce, cremini mushrooms, truffle glaze', 'price' => 280.00, 'is_veg' => true, 'is_available' => true, 'is_featured' => true, 'image_url' => 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=300&auto=format&fit=crop&q=60'],
];

$restoredItemsCount = 0;
foreach ($itemsData as $item) {
    MenuItem::updateOrCreate(
        ['id' => $item['id']],
        [
            'restaurant_id' => $restaurant->id,
            'category_id' => $item['category_id'],
            'name' => $item['name'],
            'description' => $item['description'],
            'price' => $item['price'],
            'is_veg' => $item['is_veg'],
            'is_available' => $item['is_available'],
            'is_featured' => $item['is_featured'],
            'image_url' => $item['image_url'],
        ]
    );
    $restoredItemsCount++;
}
echo "[RESTORED] Total Menu Items: {$restoredItemsCount} dishes\n";

// 6. Audit Logs
AuditLog::updateOrCreate(
    ['id' => 1],
    [
        'user_id' => 1,
        'action' => 'RESTORE_ORIGINAL_DATA',
        'details' => 'Restored original Module 1 workspace, users, outlets, categories, and culinary dishes',
        'ip_address' => '127.0.0.1',
    ]
);
echo "[RESTORED] Activity Audit Logs initialized\n\n";

echo "====================================================\n";
echo "MODULE 1 DATA RESTORATION FINISHED SUCCESSFULLY!\n";
echo "====================================================\n";
