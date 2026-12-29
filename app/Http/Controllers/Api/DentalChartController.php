<?php

namespace App\Http\Controllers\Api;

use App\Models\DentalChart;
use App\Models\DentalTreatment;
use Illuminate\Http\Request;

class DentalChartController extends BaseController
{
    public function show($patientId)
    {
        return $this->sendResponse(DentalChart::where('patient_id', $patientId)->get());
    }

    public function store(Request $request, $patientId)
    {
        $validated = $request->validate([
            'tooth_number' => 'required|integer|min:1|max:32',
            'tooth_quadrant' => 'required|string|max:20',
            'tooth_status' => 'required|string|max:50',
            'condition' => 'nullable|string',
            'treatment_notes' => 'nullable|string',
        ]);

        $validated['patient_id'] = $patientId;
        $validated['recorded_by'] = auth()->id();

        $chart = DentalChart::updateOrCreate(
            ['patient_id' => $patientId, 'tooth_number' => $validated['tooth_number']],
            $validated
        );

        return $this->sendResponse($chart, 'Dental chart updated', 201);
    }

    public function update(Request $request, $id)
    {
        $chart = DentalChart::findOrFail($id);
        $chart->update($request->validate([
            'tooth_number' => 'sometimes|integer|min:1|max:32',
            'tooth_quadrant' => 'sometimes|required|string|max:20',
            'tooth_status' => 'sometimes|required|string|max:50',
            'condition' => 'nullable|string',
            'treatment_notes' => 'nullable|string',
        ]));
        return $this->sendResponse($chart, 'Dental chart updated');
    }

    public function destroy($id)
    {
        DentalChart::findOrFail($id)->delete();
        return $this->sendResponse(null, 'Record deleted');
    }

    public function history($patientId)
    {
        return $this->sendResponse(DentalChart::where('patient_id', $patientId)->with('recordedBy')->orderBy('created_at', 'desc')->get());
    }
}

