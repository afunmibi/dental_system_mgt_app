<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Traits\Auditable;

class DentalLabCase extends Model
{
    use Auditable;

    protected $fillable = [
        'case_number', 'patient_id', 'dentist_id', 'lab_technician_id',
        'case_type', 'description', 'tooth_number', 'quadrant',
        'material', 'shade', 'received_date', 'due_date',
        'completed_date', 'status', 'notes',
    ];

    protected function casts(): array { return ['received_date' => 'date', 'due_date' => 'date', 'completed_date' => 'date']; }

    public function patient() { return $this->belongsTo(Patient::class); }
    public function dentist() { return $this->belongsTo(User::class, 'dentist_id'); }
    public function labTechnician() { return $this->belongsTo(User::class, 'lab_technician_id'); }

    public static function generateCaseNumber(): string
    {
        $prefix = 'DSH-LAB-' . date('Ymd');
        $last = static::where('case_number', 'like', $prefix . '-%')->orderBy('id', 'desc')->first();
        $num = $last ? intval(substr($last->case_number, -4)) + 1 : 1;
        return $prefix . '-' . str_pad($num, 4, '0', STR_PAD_LEFT);
    }
}
