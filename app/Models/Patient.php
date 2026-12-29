<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Patient extends Model
{
    use HasFactory, SoftDeletes, \App\Traits\Auditable;

    protected $fillable = [
        'hospital_id', 'first_name', 'last_name', 'date_of_birth', 'gender',
        'marital_status', 'occupation', 'nationality', 'state_of_origin',
        'phone', 'email', 'address', 'passport_photo',
        'emergency_contact_name', 'emergency_contact_phone', 'emergency_contact_relationship',
        'blood_group', 'genotype', 'allergies', 'medical_history',
        'dental_medical_history', 'referring_dentist', 'referral_reason',
        'patient_type', 'is_active',
    ];

    protected function casts(): array
    {
        return ['date_of_birth' => 'date', 'is_active' => 'boolean'];
    }

    public function visits() { return $this->hasMany(Visit::class); }
    public function appointments() { return $this->hasMany(Appointment::class); }
    public function dentalCharts() { return $this->hasMany(DentalChart::class); }
    public function treatmentPlans() { return $this->hasMany(TreatmentPlan::class); }
    public function invoices() { return $this->hasMany(Invoice::class); }
    public function payments() { return $this->hasMany(Payment::class); }
    public function prescriptions() { return $this->hasMany(Prescription::class); }
    public function labCases() { return $this->hasMany(DentalLabCase::class); }
    public function xrayRequests() { return $this->hasMany(XrayRequest::class); }

    public function getFullNameAttribute(): string { return "{$this->first_name} {$this->last_name}"; }
    public function getAgeAttribute(): int { return $this->date_of_birth?->age ?? 0; }

    public static function generateHospitalId(): string
    {
        $prefix = 'DSH-PAT-';
        $last = static::orderBy('id', 'desc')->first();
        $sequence = $last ? ((int) substr($last->hospital_id, -6)) + 1 : 1;
        return $prefix . str_pad($sequence, 6, '0', STR_PAD_LEFT);
    }
}
