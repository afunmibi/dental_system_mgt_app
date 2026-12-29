<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable, \App\Traits\Auditable;

    protected $fillable = [
        'name', 'username', 'email', 'password', 'role_id',
        'phone', 'address', 'date_of_birth', 'gender',
        'employee_id', 'specialization', 'is_active', 'avatar',
    ];

    protected $hidden = ['password', 'remember_token'];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'date_of_birth' => 'date',
            'is_active' => 'boolean',
        ];
    }

    public function role(): BelongsTo
    {
        return $this->belongsTo(Role::class);
    }

    public function isAdmin(): bool { return $this->role?->slug === 'admin'; }
    public function isDentist(): bool { return $this->role?->slug === 'dentist'; }
    public function isNurse(): bool { return $this->role?->slug === 'dental_nurse'; }
    public function isReceptionist(): bool { return $this->role?->slug === 'receptionist'; }
    public function isAccountant(): bool { return $this->role?->slug === 'accountant'; }

    public static function generateEmployeeId(): string
    {
        $prefix = 'DSH-';
        $last = static::where('employee_id', 'like', $prefix . '%')
            ->orderByRaw('CAST(SUBSTRING(employee_id, ' . (strlen($prefix) + 1) . ') AS UNSIGNED) DESC')
            ->first();
        $num = $last ? ((int) substr($last->employee_id, strlen($prefix))) + 1 : 1;
        return $prefix . str_pad($num, 4, '0', STR_PAD_LEFT);
    }
}
