<?php

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\Table;
use App\Models\Branch;
use App\Models\Restaurant;

$restaurant = Restaurant::first();
$branch = Branch::first();

for ($i = 1; $i <= 10; $i++) {
    Table::firstOrCreate(
        ['id' => $i],
        [
            'restaurant_id' => $restaurant->id,
            'branch_id' => $branch->id,
            'table_number' => 'Table ' . $i,
            'capacity' => 4,
            'status' => 'AVAILABLE',
        ]
    );
}

echo "[TABLES SEEDED] 10 Dining Tables created/verified in database!\n";
