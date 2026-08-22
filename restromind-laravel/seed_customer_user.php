<?php

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\User;
use App\Models\Restaurant;
use Illuminate\Support\Facades\Hash;

$restaurant = Restaurant::first();

$customer = User::updateOrCreate(
    ['email' => 'customer@restromind.cafe'],
    [
        'restaurant_id' => $restaurant->id,
        'name' => 'Rahul Sharma (Customer)',
        'phone' => '+91 98765 00000',
        'password' => Hash::make('password123'),
        'role' => 'CUSTOMER',
    ]
);

echo "[CUSTOMER SEEDED] User ID: {$customer->id} | Email: {$customer->email} | Role: {$customer->role}\n";
