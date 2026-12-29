<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PrescriptionItem extends Model
{
    protected $fillable = [
        'prescription_id', 'drug_id', 'drug_name', 'dosage', 'frequency',
        'duration', 'quantity', 'unit_price', 'total', 'notes',
    ];

    protected function casts(): array { return ['unit_price' => 'decimal:2', 'total' => 'decimal:2']; }

    public function prescription() { return $this->belongsTo(Prescription::class); }
    public function drug() { return $this->belongsTo(Drug::class); }
}
