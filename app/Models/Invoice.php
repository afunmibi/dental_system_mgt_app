<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Traits\Auditable;

class Invoice extends Model
{
    use Auditable;

    protected $fillable = [
        'invoice_number', 'visit_id', 'patient_id',
        'subtotal', 'discount', 'tax', 'total',
        'payment_status', 'paid_at', 'notes',
    ];

    protected $appends = ['paid_amount', 'balance'];

    protected function casts(): array
    {
        return [
            'subtotal' => 'decimal:2', 'discount' => 'decimal:2',
            'tax' => 'decimal:2', 'total' => 'decimal:2', 'paid_at' => 'datetime',
        ];
    }

    public function patient() { return $this->belongsTo(Patient::class); }
    public function visit() { return $this->belongsTo(Visit::class); }
    public function items() { return $this->hasMany(InvoiceItem::class); }
    public function payments() { return $this->hasMany(Payment::class); }

    public function getPaidAmountAttribute(): float
    {
        if ($this->relationLoaded('payments')) {
            return (float) $this->payments->sum('amount');
        }

        return (float) $this->payments()->sum('amount');
    }

    public function getBalanceAttribute(): float
    {
        return max(0, round($this->total - $this->paid_amount, 2));
    }

    public static function generateInvoiceNumber(): string
    {
        $prefix = 'DSH-INV-' . date('Ymd');
        $last = static::where('invoice_number', 'like', $prefix . '-%')->orderBy('id', 'desc')->first();
        $num = $last ? intval(substr($last->invoice_number, -4)) + 1 : 1;
        return $prefix . '-' . str_pad($num, 4, '0', STR_PAD_LEFT);
    }
}
