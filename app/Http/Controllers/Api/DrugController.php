<?php

namespace App\Http\Controllers\Api;

use App\Models\Drug;
use Illuminate\Http\Request;

class DrugController extends BaseController
{
    public function index(Request $request)
    {
        $query = Drug::query();
        if ($request->boolean('active_only')) $query->active();
        if ($request->search) $query->where('name', 'like', '%' . $request->search . '%');
        return $this->sendResponse($query->orderBy('name')->get());
    }

    public function store(Request $request)
    {
        $drug = Drug::create($request->validate([
            'name' => 'required|string|max:150',
            'strength' => 'nullable|string|max:50',
            'form' => 'nullable|string|max:50',
            'category' => 'nullable|string|max:50',
            'unit_price' => 'required|numeric|min:0',
            'is_active' => 'boolean',
        ]));

        return $this->sendResponse($drug, 'Drug added', 201);
    }

    public function update(Request $request, Drug $drug)
    {
        $drug->update($request->validate([
            'name' => 'required|string|max:150',
            'strength' => 'nullable|string|max:50',
            'form' => 'nullable|string|max:50',
            'category' => 'nullable|string|max:50',
            'unit_price' => 'required|numeric|min:0',
            'is_active' => 'boolean',
        ]));

        return $this->sendResponse($drug, 'Drug updated');
    }

    public function destroy(Drug $drug)
    {
        $drug->delete();
        return $this->sendResponse(null, 'Drug removed');
    }
}
