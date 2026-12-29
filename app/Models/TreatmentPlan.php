<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Traits\Auditable;

class TreatmentPlan extends Model
{
    use Auditable;

    protected $fillable = [
        'patient_id', 'visit_id', 'dentist_id', 'plan_date',
        'diagnosis', 'recommendations', 'notes',
        'total_cost', 'status', 'approved_by',
    ];

    protected function casts(): array { return ['plan_date' => 'date', 'total_cost' => 'decimal:2']; }

    protected $appends = ['plan_number'];

    public function patient() { return $this->belongsTo(Patient::class); }
    public function dentist() { return $this->belongsTo(User::class, 'dentist_id'); }
    public function items() { return $this->hasMany(TreatmentPlanItem::class); }

    public function getPlanNumberAttribute(): string
    {
        return 'DSH-TP-' . str_pad($this->id, 5, '0', STR_PAD_LEFT);
    }
}
