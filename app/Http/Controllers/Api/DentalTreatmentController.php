<?php

namespace App\Http\Controllers\Api;

use App\Models\DentalTreatment;
use Illuminate\Http\Request;

class DentalTreatmentController extends BaseController
{
    public function index(Request $request)
    {
        $query = DentalTreatment::where('is_active', true);
        if ($request->category) $query->where('category', $request->category);
        return $this->sendResponse($query->orderBy('name')->get());
    }

    public function store(Request $request)
    {
        $treatment = DentalTreatment::create($request->validate([
            'name' => 'required|string|max:200',
            'category' => 'required|string|max:100',
            'description' => 'nullable|string',
            'fee' => 'required|numeric|min:0',
        ]));
        return $this->sendResponse($treatment, 'Treatment created', 201);
    }

    public function update(Request $request, DentalTreatment $dentalTreatment)
    {
        $dentalTreatment->update($request->validate([
            'name' => 'required|string|max:200',
            'category' => 'required|string|max:100',
            'description' => 'nullable|string',
            'fee' => 'required|numeric|min:0',
            'is_active' => 'boolean',
        ]));
        return $this->sendResponse($dentalTreatment, 'Treatment updated');
    }

    public function destroy(DentalTreatment $dentalTreatment)
    {
        $dentalTreatment->update(['is_active' => false]);
        return $this->sendResponse(null, 'Treatment deactivated');
    }
}
