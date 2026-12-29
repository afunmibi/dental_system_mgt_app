<?php

namespace App\Http\Controllers\Api;

use App\Models\Visit;
use App\Models\Patient;
use Illuminate\Http\Request;

class VisitController extends BaseController
{
    public function index(Request $request)
    {
        $query = Visit::with(['patient', 'user', 'invoices.payments']);
        if ($request->status) $query->where('status', $request->status);
        if ($request->patient_id) $query->where('patient_id', $request->patient_id);
        return $this->sendResponse($query->orderBy('arrival_time', 'desc')->paginate(20));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'patient_id' => 'required|exists:patients,id',
            'visit_type' => 'sometimes|in:outpatient,emergency,follow_up',
            'complaint' => 'nullable|string|max:1000',
            'history_presenting_illness' => 'nullable|string',
            'clinical_findings' => 'nullable|string',
            'diagnosis' => 'nullable|string',
            'treatment_notes' => 'nullable|string',
            'priority' => 'sometimes|in:normal,urgent,emergency',
        ]);

        $patient = Patient::findOrFail($validated['patient_id']);
        $visit = app(\App\Services\PatientService::class)->createVisit($patient, $validated);

        return $this->sendResponse($visit->load('patient'), 'Visit created', 201);
    }

    public function show(Visit $visit)
    {
        return $this->sendResponse($visit->load(['patient', 'invoices.items', 'invoices.payments']));
    }

    public function complete(Request $request, Visit $visit)
    {
        if ($visit->status === 'completed') {
            return $this->sendResponse($visit->load('patient'), 'Visit already completed');
        }

        // A patient cannot be discharged while money is still owed on this visit.
        $outstanding = $visit->outstandingBalance();
        if ($outstanding > 0) {
            return $this->sendError(
                'Patient cannot be discharged with an outstanding balance of ' . number_format($outstanding, 2) . '. Settle all invoices for this visit first.',
                ['outstanding_balance' => $outstanding],
                422
            );
        }

        $visit->update([
            'status' => 'completed',
            'completed_time' => now(),
        ]);
        return $this->sendResponse($visit->fresh()->load('patient'), 'Visit completed');
    }
}
