<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Traits\Auditable;

class Prescription extends Model
{
    use Auditable;

    protected $fillable = [
        'prescription_number', 'patient_id', 'visit_id', 'dentist_id', 'notes',
        'status', 'dispensed_at', 'dispensed_by',
    ];

    protected function casts(): array { return ['dispensed_at' => 'datetime']; }

    public function patient() { return $this->belongsTo(Patient::class); }
    public function dentist() { return $this->belongsTo(User::class, 'dentist_id'); }
    public function dispenser() { return $this->belongsTo(User::class, 'dispensed_by'); }
    public function items() { return $this->hasMany(PrescriptionItem::class); }

    public static function generatePrescriptionNumber(): string
    {
        $prefix = 'DSH-RX-' . date('Ymd');
        $last = static::where('prescription_number', 'like', $prefix . '-%')->orderBy('id', 'desc')->first();
        $num = $last ? intval(substr($last->prescription_number, -4)) + 1 : 1;
        return $prefix . '-' . str_pad($num, 4, '0', STR_PAD_LEFT);
    }
}
