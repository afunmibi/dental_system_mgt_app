<?php

namespace App\Http\Controllers\Api;

use App\Models\XrayRequest;
use Illuminate\Http\Request;

class XrayController extends BaseController
{
    public function index(Request $request)
    {
        $query = XrayRequest::with(['patient', 'dentist']);
        if ($request->status) $query->where('status', $request->status);
        if ($request->patient_id) $query->where('patient_id', $request->patient_id);
        return $this->sendResponse($query->orderBy('created_at', 'desc')->paginate(20));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'patient_id' => 'required|exists:patients,id',
            'xray_type' => 'required|string|max:100',
            'tooth_number' => 'nullable|integer|min:1|max:32',
            'quadrant' => 'nullable|string|max:20',
            'clinical_finding' => 'nullable|string',
        ]);

        $validated['request_number'] = XrayRequest::generateRequestNumber();
        $validated['dentist_id'] = auth()->id();
        $validated['status'] = 'pending';
        $validated['requested_at'] = now();

        return $this->sendResponse(XrayRequest::create($validated)->load(['patient', 'dentist']), 'X-ray request created', 201);
    }

    public function show(XrayRequest $xrayRequest)
    {
        return $this->sendResponse($xrayRequest->load(['patient', 'dentist']));
    }

    public function addResult(Request $request, XrayRequest $xrayRequest)
    {
        $xrayRequest->update([
            'radiographer_finding' => $request->validate(['radiographer_finding' => 'required|string'])['radiographer_finding'],
            'status' => 'completed',
            'completed_at' => now(),
        ]);
        return $this->sendResponse($xrayRequest, 'X-ray result recorded');
    }
}
