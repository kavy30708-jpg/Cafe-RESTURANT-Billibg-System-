<?php

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\Branch;
use App\Models\Table;
use App\Models\Restaurant;

$restaurant = Restaurant::first();
echo "Restaurant ID: {$restaurant->id}\n";

$branches = Branch::all();
echo "Branches count: {$branches->count()}\n";
foreach($branches as $b) {
    echo "  - Branch ID: {$b->id} | Name: {$b->name}\n";
}

$tables = Table::all();
echo "Tables count: {$tables->count()}\n";
foreach($tables as $t) {
    echo "  - Table ID: {$t->id} | Number: {$t->table_number}\n";
}
