<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Traits\Auditable;

class DentalChart extends Model
{
    use Auditable;

    protected $fillable = [
        'patient_id', 'tooth_number', 'tooth_quadrant', 'tooth_status',
        'condition', 'treatment_notes', 'recorded_by',
    ];

    public function patient() { return $this->belongsTo(Patient::class); }
    public function recordedBy() { return $this->belongsTo(User::class, 'recorded_by'); }
}
