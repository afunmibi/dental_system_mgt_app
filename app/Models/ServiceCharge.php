<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ServiceCharge extends Model
{
    protected $fillable = ['name', 'type', 'amount', 'is_active'];

    protected function casts(): array
    {
        return ['amount' => 'decimal:2', 'is_active' => 'boolean'];
    }

    public static function getConsultationFee(): float
    {
        return (float) static::where('type', 'consultation')->where('is_active', true)->value('amount') ?? 0;
    }
}
