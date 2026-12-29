<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Traits\Auditable;

class Visit extends Model
{
    use Auditable;

    protected $fillable = [
        'visit_number', 'patient_id', 'user_id', 'visit_type',
        'status', 'arrival_time', 'treatment_time', 'completed_time',
        'complaint', 'history_presenting_illness', 'clinical_findings',
        'diagnosis', 'treatment_notes', 'notes',
    ];

    protected $appends = ['outstanding_balance'];

    protected function casts(): array
    {
        return [
            'arrival_time' => 'datetime',
            'treatment_time' => 'datetime',
            'completed_time' => 'datetime',
        ];
    }

    public function patient() { return $this->belongsTo(Patient::class); }
    public function user() { return $this->belongsTo(User::class); }
    public function invoices() { return $this->hasMany(Invoice::class); }

    /** Unpaid amount across every invoice raised for this visit. */
    public function outstandingBalance(): float
    {
        return (float) $this->invoices()
            ->withSum('payments', 'amount')
            ->get()
            ->sum(fn ($invoice) => max(0, (float) $invoice->total - (float) ($invoice->payments_sum_amount ?? 0)));
    }

    public function getOutstandingBalanceAttribute(): float
    {
        // Reuse invoices already eager-loaded by the controller to avoid extra queries.
        if ($this->relationLoaded('invoices')) {
            return (float) $this->invoices->sum(fn ($invoice) => $invoice->balance);
        }

        return $this->outstandingBalance();
    }

    public static function generateVisitNumber(): string
    {
        $prefix = 'DSH-VIS-' . date('Ymd');
        $last = static::where('visit_number', 'like', $prefix . '-%')->orderBy('id', 'desc')->first();
        $num = $last ? intval(substr($last->visit_number, -4)) + 1 : 1;
        return $prefix . '-' . str_pad($num, 4, '0', STR_PAD_LEFT);
    }
}
