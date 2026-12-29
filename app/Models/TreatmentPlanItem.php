<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TreatmentPlanItem extends Model
{
    protected $fillable = [
        'treatment_plan_id', 'dental_treatment_id', 'tooth_number',
        'quadrant', 'description', 'quantity', 'unit_price',
        'total_price', 'status',
    ];

    protected function casts(): array { return ['unit_price' => 'decimal:2', 'total_price' => 'decimal:2']; }

    public function treatmentPlan() { return $this->belongsTo(TreatmentPlan::class); }
    public function dentalTreatment() { return $this->belongsTo(DentalTreatment::class); }
}
