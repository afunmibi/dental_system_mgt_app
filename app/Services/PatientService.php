<?php

namespace App\Services;

use App\Models\Patient;
use App\Models\Visit;
use App\Models\Queue;
use Illuminate\Support\Facades\DB;

class PatientService
{
    public function registerPatient(array $data): Patient
    {
        return DB::transaction(function () use ($data) {
            $data['hospital_id'] = Patient::generateHospitalId();
            return Patient::create($data);
        });
    }

    public function createVisit(Patient $patient, array $data): Visit
    {
        return DB::transaction(function () use ($patient, $data) {
            $visit = Visit::create([
                'visit_number' => Visit::generateVisitNumber(),
                'patient_id' => $patient->id,
                'user_id' => $data['user_id'] ?? auth()->id(),
                'visit_type' => $data['visit_type'] ?? 'outpatient',
                'status' => 'registered',
                'arrival_time' => $data['arrival_time'] ?? now(),
                'complaint' => $data['complaint'] ?? null,
                'history_presenting_illness' => $data['history_presenting_illness'] ?? null,
                'clinical_findings' => $data['clinical_findings'] ?? null,
                'diagnosis' => $data['diagnosis'] ?? null,
                'treatment_notes' => $data['treatment_notes'] ?? null,
            ]);

            app(QueueService::class)->createQueue($visit, $patient, 'triage', null, $data['priority'] ?? 'normal');

            return $visit;
        });
    }

    public function updatePatient(Patient $patient, array $data): Patient
    {
        return DB::transaction(function () use ($patient, $data) {
            $patient->update($data);
            return $patient->fresh();
        });
    }
}
