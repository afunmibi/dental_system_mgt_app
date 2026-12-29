<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Traits\Auditable;

class Appointment extends Model
{
    use Auditable;

    protected $fillable = [
        'appointment_number', 'patient_id', 'doctor_id', 'visit_id',
        'appointment_date', 'start_time', 'end_time', 'type',
        'reason', 'notes', 'status', 'payment_status',
        'consultation_fee', 'cancelled_reason',
    ];

    protected function casts(): array { return ['appointment_date' => 'date']; }

    public function patient() { return $this->belongsTo(Patient::class); }
    public function doctor() { return $this->belongsTo(User::class, 'doctor_id'); }
    public function visit() { return $this->belongsTo(Visit::class); }

    public static function generateAppointmentNumber(): string
    {
        $prefix = 'DSH-APT-' . date('Ymd');
        $last = static::where('appointment_number', 'like', $prefix . '-%')->orderBy('id', 'desc')->first();
        $num = $last ? intval(substr($last->appointment_number, -4)) + 1 : 1;
        return $prefix . '-' . str_pad($num, 4, '0', STR_PAD_LEFT);
    }
}
