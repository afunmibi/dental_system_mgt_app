<?php

namespace App\Http\Controllers\Api;

use App\Models\Appointment;
use App\Models\ServiceCharge;
use Illuminate\Http\Request;

class AppointmentController extends BaseController
{
    public function index(Request $request)
    {
        $query = Appointment::with(['patient', 'doctor']);
        if ($request->status) $query->where('status', $request->status);
        if ($request->doctor_id) $query->where('doctor_id', $request->doctor_id);
        if ($request->patient_id) $query->where('patient_id', $request->patient_id);
        if ($request->from) $query->whereDate('appointment_date', '>=', $request->from);
        if ($request->to) $query->whereDate('appointment_date', '<=', $request->to);
        return $this->sendResponse($query->orderBy('appointment_date', 'desc')->orderBy('start_time')->paginate(20));
    }

    public function calendar(Request $request)
    {
        $date = $request->date ?: now()->toDateString();

        $query = Appointment::with(['patient', 'doctor'])->whereDate('appointment_date', $date);
        if ($request->doctor_id) $query->where('doctor_id', $request->doctor_id);

        return $this->sendResponse($query->orderBy('start_time')->get());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'patient_id' => 'required|exists:patients,id',
            'doctor_id' => 'required|exists:users,id',
            'appointment_date' => 'required|date|after_or_equal:today',
            'start_time' => 'required',
            'end_time' => 'required',
            'type' => 'sometimes|in:consultation,follow_up,emergency,surgery,procedure,review',
            'reason' => 'nullable|string',
            'notes' => 'nullable|string',
        ]);

        $validated['appointment_number'] = Appointment::generateAppointmentNumber();
        $validated['consultation_fee'] = ServiceCharge::getConsultationFee();
        $validated['payment_status'] = 'pending';
        $validated['status'] = 'scheduled';
        $appointment = Appointment::create($validated);

        return $this->sendResponse($appointment->load(['patient', 'doctor']), 'Appointment created', 201);
    }

    public function show($id)
    {
        return $this->sendResponse(Appointment::with(['patient', 'doctor'])->findOrFail($id));
    }

    public function update(Request $request, $id)
    {
        $appointment = Appointment::findOrFail($id);
        $appointment->update($request->validate([
            'appointment_date' => 'sometimes|date|after_or_equal:today',
            'start_time' => 'sometimes', 'end_time' => 'sometimes',
            'type' => 'sometimes|in:consultation,follow_up,emergency,surgery,procedure,review',
            'reason' => 'nullable|string', 'notes' => 'nullable|string',
        ]));
        return $this->sendResponse($appointment->fresh()->load(['patient', 'doctor']), 'Appointment updated');
    }

    public function updateStatus(Request $request, $id)
    {
        $appointment = Appointment::findOrFail($id);
        $appointment->update($request->validate([
            'status' => 'required|in:scheduled,confirmed,in_progress,completed,cancelled',
        ]));
        return $this->sendResponse($appointment, 'Appointment status updated');
    }

    public function confirm($id)
    {
        Appointment::findOrFail($id)->update(['status' => 'confirmed']);
        return $this->sendResponse(null, 'Appointment confirmed');
    }

    public function complete($id)
    {
        Appointment::findOrFail($id)->update(['status' => 'completed']);
        return $this->sendResponse(null, 'Appointment completed');
    }

    public function cancel(Request $request, $id)
    {
        Appointment::findOrFail($id)->update([
            'status' => 'cancelled',
            'cancelled_reason' => $request->cancelled_reason,
        ]);
        return $this->sendResponse(null, 'Appointment cancelled');
    }

    public function doctorSchedule($doctorId, $date)
    {
        return $this->sendResponse(Appointment::with('patient')
            ->where('doctor_id', $doctorId)->whereDate('appointment_date', $date)
            ->where('status', '!=', 'cancelled')->orderBy('start_time')->get());
    }
}
