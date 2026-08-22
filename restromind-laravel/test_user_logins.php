<?php

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth;

echo "=== USER CREDENTIALS & LOGIN VERIFICATION ===\n\n";

$users = User::all();

foreach ($users as $user) {
    echo "User ID: {$user->id} | Email: {$user->email} | Name: {$user->name} | Role: {$user->role}\n";
    $testPasswords = ['password123', 'password', '123456', 'admin123', 'secret'];
    $matched = false;
    foreach ($testPasswords as $pass) {
        if (Hash::check($pass, $user->password)) {
            echo "   [MATCH] Password is: '{$pass}'\n";
            $matched = true;
            break;
        }
    }
    if (!$matched) {
        echo "   [NO MATCH IN COMMON DICTIONARY] Hash: {$user->password}\n";
    }
}

echo "\n=============================================\n";
