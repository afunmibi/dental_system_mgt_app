<?php

namespace App\Http\Controllers\Api;

use App\Models\DentalLabCase;
use Illuminate\Http\Request;

class DentalLabController extends BaseController
{
    public function index(Request $request)
    {
        $query = DentalLabCase::with(['patient', 'dentist', 'labTechnician']);
        if ($request->status) $query->where('status', $request->status);
        if ($request->patient_id) $query->where('patient_id', $request->patient_id);
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('case_number', 'like', "%{$search}%")
                  ->orWhere('case_type', 'like', "%{$search}%")
                  ->orWhereHas('patient', function ($p) use ($search) {
                      $p->where('first_name', 'like', "%{$search}%")
                        ->orWhere('last_name', 'like', "%{$search}%");
                  });
            });
        }
        return $this->sendResponse($query->orderBy('created_at', 'desc')->paginate(20));
    }

    // Active lab technicians, used to assign a case to a technician.
    public function technicians()
    {
        return $this->sendResponse(
            \App\Models\User::whereHas('role', fn ($q) => $q->where('slug', 'lab_technician'))
                ->where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name'])
        );
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'patient_id' => 'required|exists:patients,id',
            'case_type' => 'required|string|max:100',
            'description' => 'nullable|string',
            'tooth_number' => 'nullable|integer|min:1|max:32',
            'quadrant' => 'nullable|string|max:20',
            'material' => 'nullable|string|max:100',
            'shade' => 'nullable|string|max:50',
            'due_date' => 'nullable|date|after:today',
            'notes' => 'nullable|string',
        ]);

        $validated['case_number'] = DentalLabCase::generateCaseNumber();
        $validated['dentist_id'] = auth()->id();
        $validated['status'] = 'pending';
        $validated['received_date'] = now();

        return $this->sendResponse(
            DentalLabCase::create($validated)->load(['patient', 'dentist']),
            'Lab case created', 201
        );
    }

    public function show(DentalLabCase $dentalLabCase)
    {
        return $this->sendResponse($dentalLabCase->load(['patient', 'dentist', 'labTechnician']));
    }

    public function update(Request $request, DentalLabCase $dentalLabCase)
    {
        $validated = $request->validate([
            'case_type' => 'sometimes|required|string|max:100',
            'description' => 'nullable|string',
            'tooth_number' => 'nullable|integer|min:1|max:32',
            'quadrant' => 'nullable|string|max:20',
            'material' => 'nullable|string|max:100',
            'shade' => 'nullable|string|max:50',
            'due_date' => 'nullable|date',
            'notes' => 'nullable|string',
        ]);

        $dentalLabCase->update($validated);
        return $this->sendResponse($dentalLabCase->load(['patient', 'dentist', 'labTechnician']), 'Lab case updated');
    }

    public function updateStatus(Request $request, DentalLabCase $dentalLabCase)
    {
        $data = $request->validate([
            'status' => 'required|in:pending,in_progress,completed,cancelled',
            'lab_technician_id' => 'nullable|exists:users,id',
        ]);

        if ($data['status'] === 'completed') {
            $data['completed_date'] = now();
        }

        $dentalLabCase->update($data);
        return $this->sendResponse($dentalLabCase->load(['patient', 'dentist', 'labTechnician']), 'Lab case status updated');
    }
}
