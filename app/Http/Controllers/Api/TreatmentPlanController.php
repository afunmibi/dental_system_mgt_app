<?php

namespace App\Http\Controllers\Api;

use App\Models\TreatmentPlan;
use App\Models\TreatmentPlanItem;
use App\Models\DentalTreatment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TreatmentPlanController extends BaseController
{
    public function index(Request $request)
    {
        $query = TreatmentPlan::with(['patient', 'dentist', 'items.dentalTreatment']);
        if ($request->patient_id) $query->where('patient_id', $request->patient_id);
        if ($request->status) $query->where('status', $request->status);
        return $this->sendResponse($query->orderBy('created_at', 'desc')->paginate(20));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'patient_id' => 'required|exists:patients,id',
            'diagnosis' => 'nullable|string',
            'recommendations' => 'nullable|string',
            'notes' => 'nullable|string',
            'items' => 'required|array|min:1',
            'items.*.dental_treatment_id' => 'required|exists:dental_treatments,id',
            'items.*.tooth_number' => 'nullable|integer|min:1|max:32',
            'items.*.quadrant' => 'nullable|string',
            'items.*.quantity' => 'required|integer|min:1',
        ]);

        return DB::transaction(function () use ($validated) {
            $totalCost = 0;
            $itemsData = [];

            foreach ($validated['items'] as $item) {
                $treatment = DentalTreatment::findOrFail($item['dental_treatment_id']);
                $unitPrice = (float) $treatment->fee;
                $totalPrice = $unitPrice * (int) $item['quantity'];
                $totalCost += $totalPrice;

                $itemsData[] = [
                    'dental_treatment_id' => $item['dental_treatment_id'],
                    'tooth_number' => $item['tooth_number'] ?? null,
                    'quadrant' => $item['quadrant'] ?? null,
                    'description' => $treatment->name,
                    'quantity' => $item['quantity'],
                    'unit_price' => $unitPrice,
                    'total_price' => $totalPrice,
                    'status' => 'pending',
                ];
            }

            $plan = TreatmentPlan::create([
                'patient_id' => $validated['patient_id'],
                'dentist_id' => auth()->id(),
                'plan_date' => now(),
                'diagnosis' => $validated['diagnosis'] ?? null,
                'recommendations' => $validated['recommendations'] ?? null,
                'notes' => $validated['notes'] ?? null,
                'total_cost' => $totalCost,
                'status' => 'pending',
            ]);

            foreach ($itemsData as $item) {
                $plan->items()->create($item);
            }

            return $this->sendResponse($plan->load(['patient', 'dentist', 'items.dentalTreatment']), 'Treatment plan created', 201);
        });
    }

    public function show(TreatmentPlan $treatmentPlan)
    {
        return $this->sendResponse($treatmentPlan->load(['patient', 'dentist', 'items.dentalTreatment']));
    }

    public function updateStatus(Request $request, TreatmentPlan $treatmentPlan)
    {
        $treatmentPlan->update($request->validate([
            'status' => 'required|in:pending,approved,in_progress,completed,cancelled',
        ]));
        return $this->sendResponse($treatmentPlan, 'Treatment plan status updated');
    }

    public function print(Request $request, TreatmentPlan $treatmentPlan)
    {
        $treatmentPlan->load(['patient', 'dentist', 'items.dentalTreatment']);
        return $this->sendResponse($treatmentPlan, 'Treatment plan ready for printing');
    }
}
