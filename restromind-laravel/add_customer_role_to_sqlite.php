<?php

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Support\Facades\DB;

echo "--- UPDATING SQLITE USERS TABLE CHECK CONSTRAINT --- \n";

DB::transaction(function() {
    // 1. Create temporary new users table without old restrictive check constraint
    DB::statement('
        CREATE TABLE users_new (
            id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
            restaurant_id INTEGER DEFAULT NULL,
            name VARCHAR(255) NOT NULL,
            email VARCHAR(255) NOT NULL UNIQUE,
            phone VARCHAR(255) DEFAULT NULL,
            email_verified_at DATETIME DEFAULT NULL,
            password VARCHAR(255) NOT NULL,
            role VARCHAR(255) NOT NULL DEFAULT "RESTAURANT_OWNER",
            avatar_url VARCHAR(255) DEFAULT NULL,
            remember_token VARCHAR(100) DEFAULT NULL,
            created_at DATETIME DEFAULT NULL,
            updated_at DATETIME DEFAULT NULL,
            deleted_at DATETIME DEFAULT NULL,
            FOREIGN KEY (restaurant_id) REFERENCES restaurants (id) ON DELETE CASCADE
        )
    ');

    // 2. Copy existing data
    DB::statement('INSERT INTO users_new SELECT * FROM users');

    // 3. Drop old table and rename
    DB::statement('DROP TABLE users');
    DB::statement('ALTER TABLE users_new RENAME TO users');

    // 4. Re-create indices
    DB::statement('CREATE INDEX users_restaurant_id_role_index ON users (restaurant_id, role)');
});

echo "--- SQLITE USERS TABLE CHECK CONSTRAINT UPDATED SUCCESSFULLY! --- \n";
