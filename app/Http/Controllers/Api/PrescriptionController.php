<?php

namespace App\Http\Controllers\Api;

use App\Models\Drug;
use App\Models\Prescription;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PrescriptionController extends BaseController
{
    public function index(Request $request)
    {
        $query = Prescription::with(['patient', 'dentist', 'dispenser', 'items.drug']);
        if ($request->patient_id) $query->where('patient_id', $request->patient_id);
        if ($request->status) $query->where('status', $request->status);
        return $this->sendResponse($query->orderBy('created_at', 'desc')->paginate(20));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'patient_id' => 'required|exists:patients,id',
            'notes' => 'nullable|string',
            'items' => 'required|array|min:1',
            'items.*.drug_id' => 'nullable|exists:drugs,id',
            'items.*.drug_name' => 'required_without:items.*.drug_id|nullable|string|max:200',
            'items.*.dosage' => 'required|string|max:100',
            'items.*.frequency' => 'required|string|max:100',
            'items.*.duration' => 'required|string|max:100',
            'items.*.quantity' => 'required|string|max:50',
            'items.*.notes' => 'nullable|string',
        ]);

        return DB::transaction(function () use ($validated) {
            $prescription = Prescription::create([
                'prescription_number' => Prescription::generatePrescriptionNumber(),
                'patient_id' => $validated['patient_id'],
                'dentist_id' => auth()->id(),
                'notes' => $validated['notes'] ?? null,
                'status' => 'active',
            ]);

            foreach ($validated['items'] as $item) {
                $drug = !empty($item['drug_id']) ? Drug::find($item['drug_id']) : null;
                $qty = (int) filter_var($item['quantity'], FILTER_SANITIZE_NUMBER_INT);

                $prescription->items()->create([
                    'drug_id' => $drug?->id,
                    'drug_name' => $drug?->name ?? ($item['drug_name'] ?? ''),
                    'dosage' => $item['dosage'],
                    'frequency' => $item['frequency'],
                    'duration' => $item['duration'],
                    'quantity' => $item['quantity'],
                    'unit_price' => $drug?->unit_price ?? 0,
                    'total' => round(($drug?->unit_price ?? 0) * max(1, $qty), 2),
                    'notes' => $item['notes'] ?? null,
                ]);
            }

            return $this->sendResponse($prescription->load(['patient', 'dentist', 'items.drug']), 'Prescription created', 201);
        });
    }

    public function show(Prescription $prescription)
    {
        return $this->sendResponse($prescription->load(['patient', 'dentist', 'dispenser', 'items.drug']));
    }

    public function updateStatus(Request $request, Prescription $prescription)
    {
        $prescription->update($request->validate(['status' => 'required|in:active,dispensed,cancelled']));
        return $this->sendResponse($prescription, 'Prescription status updated');
    }

    /** Pharmacy marks a prescription as dispensed. */
    public function dispense(Prescription $prescription)
    {
        if ($prescription->status !== 'active') {
            return $this->sendError('Only active prescriptions can be dispensed.', [], 422);
        }

        $prescription->update([
            'status' => 'dispensed',
            'dispensed_at' => now(),
            'dispensed_by' => auth()->id(),
        ]);

        return $this->sendResponse($prescription->fresh()->load(['patient', 'dentist', 'dispenser', 'items.drug']), 'Prescription dispensed');
    }
}
