<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    use HasFactory, Notifiable, SoftDeletes;

    protected $fillable = [
        'restaurant_id',
        'name',
        'email',
        'phone',
        'password',
        'role',
        'avatar_url',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function restaurant()
    {
        return $this->belongsTo(Restaurant::class);
    }

    public function isSuperAdmin(): bool
    {
        return $this->role === 'SUPER_ADMIN';
    }

    public function isOwner(): bool
    {
        return $this->role === 'RESTAURANT_OWNER';
    }

    public function isManager(): bool
    {
        return in_array($this->role, ['SUPER_ADMIN', 'RESTAURANT_OWNER', 'MANAGER', 'BRANCH_MANAGER']);
    }

    public function isCustomer(): bool
    {
        return $this->role === 'CUSTOMER';
    }

    public function favorites()
    {
        return $this->hasMany(Favorite::class);
    }

    public function customerNotifications()
    {
        return $this->hasMany(CustomerNotification::class);
    }
}
