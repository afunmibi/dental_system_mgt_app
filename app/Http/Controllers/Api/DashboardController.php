<?php

namespace App\Http\Controllers\Api;

use App\Models\Patient;
use App\Models\Visit;
use App\Models\Invoice;
use App\Models\Payment;
use App\Models\Appointment;
use App\Models\DentalLabCase;
use App\Models\Prescription;
use App\Models\TreatmentPlan;
use App\Models\XrayRequest;
use App\Models\User;
use App\Models\Queue;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends BaseController
{
    public function stats()
    {
        $today = now();

        // Cash actually collected (payments), grouped per day so the desk officer
        // and admin see "money per day" rather than only invoiced totals.
        $paymentsWeek = Payment::where('created_at', '>=', $today->copy()->startOfWeek())
            ->get(['created_at', 'amount']);
        $paymentsMonth = Payment::where('created_at', '>=', $today->copy()->startOfMonth())
            ->get(['created_at', 'amount']);
        $recentPayments = Payment::where('created_at', '>=', $today->copy()->subDays(6)->startOfDay())
            ->get(['created_at', 'amount']);

        $byDay = $recentPayments->groupBy(fn ($p) => $p->created_at->format('Y-m-d'))
            ->map(fn ($g) => (float) $g->sum('amount'));

        $revenueTrend = collect(range(6, 0))->map(function ($d) use ($byDay) {
            $date = now()->subDays($d)->format('Y-m-d');
            return ['date' => $date, 'amount' => (float) ($byDay[$date] ?? 0)];
        })->values();

        $outstanding = (float) Invoice::withSum('payments', 'amount')
            ->where('payment_status', '!=', 'paid')
            ->get()
            ->sum(fn ($i) => max(0, (float) $i->total - (float) ($i->payments_sum_amount ?? 0)));

        $data = [
            // Money
            'today_revenue' => (float) $recentPayments->filter(fn ($p) => $p->created_at->isToday())->sum('amount'),
            'today_payments' => $recentPayments->filter(fn ($p) => $p->created_at->isToday())->count(),
            'week_revenue' => (float) $paymentsWeek->sum('amount'),
            'month_revenue' => (float) $paymentsMonth->sum('amount'),
            'outstanding_total' => $outstanding,
            'unpaid_invoices' => Invoice::where('payment_status', '!=', 'paid')->count(),
            'revenue_trend' => $revenueTrend,
            // Front desk / coordination
            'total_patients' => Patient::count(),
            'new_patients_today' => Patient::whereDate('created_at', $today->toDateString())->count(),
            'today_appointments' => Appointment::whereDate('appointment_date', $today->toDateString())->count(),
            'appointments_completed' => Appointment::whereDate('appointment_date', $today->toDateString())->where('status', 'completed')->count(),
            'active_visits' => Visit::whereIn('status', ['registered', 'in_treatment', 'waiting'])->count(),
            'queue_waiting' => Queue::where('status', 'waiting')->count(),
            'queue_in_progress' => Queue::where('status', 'in_progress')->count(),
            'queue_unassigned' => Queue::whereIn('status', ['waiting', 'in_progress'])->whereNull('assigned_to')->count(),
            // Clinical
            'pending_lab' => DentalLabCase::whereIn('status', ['pending', 'in_progress'])->count(),
            'xrays_pending' => XrayRequest::where('status', 'pending')->count(),
            'prescriptions_active' => Prescription::where('status', 'active')->count(),
            'treatment_plans_active' => TreatmentPlan::whereIn('status', ['draft', 'pending', 'approved', 'in_progress'])->count(),
            // Administration
            'total_users' => User::count(),
            'active_users' => User::where('is_active', true)->count(),
        ];

        return $this->sendResponse($data);
    }

    public function recentActivity(Request $request)
    {
        $today = now()->toDateString();

        return $this->sendResponse([
            'today_appointments' => Appointment::with(['patient', 'doctor'])
                ->whereDate('appointment_date', $today)
                ->orderBy('start_time')
                ->limit(5)
                ->get(),
        ]);
    }

    public function overview()
    {
        // Group in PHP so the query works on both MySQL and SQLite (tests).
        $invoices = Invoice::where('created_at', '>=', now()->subMonths(6))
            ->get(['created_at', 'total', 'payment_status']);
        $monthly = $invoices->groupBy(fn ($i) => $i->created_at->format('Y-m'))
            ->map(fn ($g, $month) => [
                'month' => $month,
                'revenue' => (float) $g->where('payment_status', 'paid')->sum('total'),
                'total_invoices' => $g->count(),
            ])
            ->sortKeys()->values();

        $patients = Patient::where('created_at', '>=', now()->subMonths(6))
            ->get(['created_at']);
        $growth = $patients->groupBy(fn ($p) => $p->created_at->format('Y-m'))
            ->map(fn ($g, $month) => ['month' => $month, 'count' => $g->count()])
            ->sortKeys()->values();

        return $this->sendResponse([
            'monthly_revenue' => $monthly,
            'patient_growth' => $growth,
        ]);
    }
}
