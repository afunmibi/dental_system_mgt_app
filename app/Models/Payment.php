<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Traits\Auditable;

class Payment extends Model
{
    use Auditable;

    protected $fillable = ['invoice_id', 'patient_id', 'amount', 'payment_method', 'reference', 'bank_name', 'notes'];

    protected function casts(): array { return ['amount' => 'decimal:2']; }

    public function invoice() { return $this->belongsTo(Invoice::class); }
    public function patient() { return $this->belongsTo(Patient::class); }
}
