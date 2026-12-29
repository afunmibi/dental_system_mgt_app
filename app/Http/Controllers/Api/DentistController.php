<?php

namespace App\Http\Controllers\Api;

use App\Models\Appointment;
use App\Models\DentalLabCase;
use App\Models\Prescription;
use App\Models\Queue;
use App\Models\TreatmentPlan;
use App\Models\Visit;
use App\Models\XrayRequest;
use Illuminate\Http\Request;

class DentistController extends BaseController
{
    /**
     * Consolidated clinical desk for a dentist.
     *
     * A dentist only ever sees their own workload; an admin (who is not
     * necessarily a clinician) sees the whole clinic.
     */
    public function workspace(Request $request)
    {
        $user = $request->user();
        $mine = $user->role?->slug === 'dentist';
        $me = $user->id;
        $today = now()->toDateString();

        $scope = fn ($query, string $column) => $mine ? $query->where($column, $me) : $query;

        $appointments = $scope(
            Appointment::with('patient')->whereDate('appointment_date', $today),
            'doctor_id'
        )->orderBy('start_time')->get();

        $queue = Queue::with('patient')
            ->whereIn('status', ['waiting', 'in_progress'])
            ->when($mine, fn ($q) => $q->where(fn ($w) => $w->whereNull('assigned_to')->orWhere('assigned_to', $me)))
            ->orderBy('position')
            ->get();

        $visits = $scope(
            Visit::with(['patient', 'user']),
            'user_id'
        )->orderBy('arrival_time', 'desc')->limit(5)->get();

        $labCases = $scope(
            DentalLabCase::with('patient')->whereIn('status', ['pending', 'in_progress']),
            'dentist_id'
        )->orderBy('due_date')->limit(5)->get();

        $xrays = $scope(
            XrayRequest::with('patient')->where('status', 'pending'),
            'dentist_id'
        )->orderBy('requested_at', 'desc')->limit(5)->get();

        $prescriptions = $scope(
            Prescription::with(['patient', 'items']),
            'dentist_id'
        )->orderBy('created_at', 'desc')->limit(5)->get();

        $treatmentPlans = $scope(
            TreatmentPlan::with('patient'),
            'dentist_id'
        )->orderBy('created_at', 'desc')->limit(5)->get();

        return $this->sendResponse([
            'scope' => $mine ? 'mine' : 'all',
            'counts' => [
                'appointments_today' => $appointments->count(),
                'queue_waiting' => $queue->count(),
                'active_visits' => Visit::when($mine, fn ($q) => $q->where('user_id', $me))
                    ->whereIn('status', ['registered', 'in_treatment', 'waiting'])->count(),
                'lab_pending' => DentalLabCase::when($mine, fn ($q) => $q->where('dentist_id', $me))
                    ->whereIn('status', ['pending', 'in_progress'])->count(),
                'xrays_pending' => XrayRequest::when($mine, fn ($q) => $q->where('dentist_id', $me))
                    ->where('status', 'pending')->count(),
                'prescriptions' => Prescription::when($mine, fn ($q) => $q->where('dentist_id', $me))->count(),
                'treatment_plans' => TreatmentPlan::when($mine, fn ($q) => $q->where('dentist_id', $me))->count(),
            ],
            'appointments_today' => $appointments,
            'queue_waiting' => $queue,
            'recent_visits' => $visits,
            'lab_cases' => $labCases,
            'xray_requests' => $xrays,
            'prescriptions' => $prescriptions,
            'treatment_plans' => $treatmentPlans,
        ]);
    }
}
