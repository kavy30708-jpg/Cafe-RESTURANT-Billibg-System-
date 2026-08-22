<?php

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

echo "=== DATABASE REPOSITORY SUMMARY ===\n";

$restaurants = \App\Models\Restaurant::all();
echo "Restaurants (" . $restaurants->count() . "):\n";
foreach ($restaurants as $r) {
    echo "  - ID: {$r->id} | Name: {$r->name} | Slug: {$r->slug} | Email: {$r->email} | Currency: {$r->currency}\n";
}

$users = \App\Models\User::all();
echo "\nUsers (" . $users->count() . "):\n";
foreach ($users as $u) {
    echo "  - ID: {$u->id} | Name: {$u->name} | Email: {$u->email} | Role: {$u->role}\n";
}

$branches = \App\Models\Branch::all();
echo "\nBranches (" . $branches->count() . "):\n";
foreach ($branches as $b) {
    echo "  - ID: {$b->id} | Name: {$b->name} | City: {$b->city} | Address: {$b->address} | Active: " . ($b->is_active ? 'Yes' : 'No') . "\n";
}

$categories = \App\Models\Category::all();
echo "\nCategories (" . $categories->count() . "):\n";
foreach ($categories as $c) {
    echo "  - ID: {$c->id} | Name: {$c->name} | Slug: {$c->slug}\n";
}

$items = \App\Models\MenuItem::all();
echo "\nMenu Items (" . $items->count() . "):\n";
foreach ($items as $item) {
    echo "  - ID: {$item->id} | Name: {$item->name} | Price: ₹{$item->price} | Available: " . ($item->is_available ? 'Yes' : 'No') . "\n";
}

$auditLogs = \App\Models\AuditLog::all();
echo "\nAudit Logs (" . $auditLogs->count() . "):\n";
foreach ($auditLogs as $log) {
    echo "  - ID: {$log->id} | Action: {$log->action} | Details: {$log->details}\n";
}

echo "===================================\n";
