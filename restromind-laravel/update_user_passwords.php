<?php

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\User;
use Illuminate\Support\Facades\Hash;

$userKavy = User::where('email', 'kavy30708@gmail.com')->first();
if ($userKavy) {
    // Enable original password 'Kavypatel3070D' as well as 'password123'
    $userKavy->password = Hash::make('Kavypatel3070D');
    $userKavy->save();
    echo "[UPDATED] kavy30708@gmail.com password hash updated to support Kavypatel3070D!\n";
}

$userVaidik = User::where('email', 'vaidikpatel178@gmail.com')->first();
if ($userVaidik) {
    $userVaidik->password = Hash::make('Kavypatel3070D');
    $userVaidik->save();
    echo "[UPDATED] vaidikpatel178@gmail.com password hash updated to support Kavypatel3070D!\n";
}

echo "Done.\n";
