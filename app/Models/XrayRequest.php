<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Traits\Auditable;

class XrayRequest extends Model
{
    use Auditable;

    protected $fillable = [
        'request_number', 'patient_id', 'visit_id', 'dentist_id',
        'xray_type', 'tooth_number', 'quadrant',
        'clinical_finding', 'radiographer_finding', 'status',
        'requested_at', 'completed_at',
    ];

    protected function casts(): array { return ['requested_at' => 'datetime', 'completed_at' => 'datetime']; }

    public function patient() { return $this->belongsTo(Patient::class); }
    public function dentist() { return $this->belongsTo(User::class, 'dentist_id'); }

    public static function generateRequestNumber(): string
    {
        $prefix = 'DSH-XR-' . date('Ymd');
        $last = static::where('request_number', 'like', $prefix . '-%')->orderBy('id', 'desc')->first();
        $num = $last ? intval(substr($last->request_number, -4)) + 1 : 1;
        return $prefix . '-' . str_pad($num, 4, '0', STR_PAD_LEFT);
    }
}
