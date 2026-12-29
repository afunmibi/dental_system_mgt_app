<?php

namespace App\Http\Controllers\Api;

use App\Models\Patient;
use App\Models\Invoice;
use App\Models\Payment;
use App\Models\DentalLabCase;
use App\Models\TreatmentPlan;
use App\Services\ReportExportService;
use Illuminate\Http\Request;

class ReportController extends BaseController
{
    protected $exporter;

    public function __construct(ReportExportService $exporter)
    {
        $this->exporter = $exporter;
    }

    public function dailyRevenue(Request $request)
    {
        $date = $request->date ?: now()->toDateString();
        return $this->sendResponse([
            'date' => $date,
            'total_revenue' => (float) Payment::whereDate('created_at', $date)->sum('amount'),
            'total_invoices' => Invoice::whereDate('created_at', $date)->count(),
            'paid_invoices' => Invoice::whereDate('created_at', $date)->where('payment_status', 'paid')->count(),
        ]);
    }

    public function revenueTrend(Request $request)
    {
        // Aggregate in PHP for cross-database compatibility (MySQL runtime, SQLite tests).
        $months = (int) ($request->months ?? 6);
        $invoices = Invoice::where('created_at', '>=', now()->subMonths($months))
            ->get(['created_at', 'total', 'payment_status']);

        $trend = $invoices->groupBy(fn ($i) => $i->created_at->format('Y-m'))
            ->map(fn ($g, $month) => [
                'month' => $month,
                'revenue' => (float) $g->where('payment_status', 'paid')->sum('total'),
                'invoices' => $g->count(),
            ])
            ->sortKeys()->values();

        return $this->sendResponse($trend);
    }

    public function treatmentStats()
    {
        return $this->sendResponse(TreatmentPlan::select('status', \Illuminate\Support\Facades\DB::raw('count(*) as count'))
            ->groupBy('status')->get());
    }

    public function labSummary()
    {
        return $this->sendResponse(DentalLabCase::select('status', \Illuminate\Support\Facades\DB::raw('count(*) as count'))
            ->groupBy('status')->get());
    }

    public function patientSummary()
    {
        return $this->sendResponse([
            'total' => Patient::count(),
            'new_this_month' => Patient::whereYear('created_at', now()->year)
                ->whereMonth('created_at', now()->month)->count(),
            'by_gender' => Patient::select('gender', \Illuminate\Support\Facades\DB::raw('count(*) as count'))
                ->groupBy('gender')->get(),
        ]);
    }

    /**
     * Download any report as CSV or PDF: /reports/{report}/export?format=pdf
     */
    public function export(Request $request, string $report)
    {
        $data = $this->reportData($report, $request);

        if (!$data) {
            return $this->sendError('Unknown report: ' . $report, [], 404);
        }

        return $this->exporter->respond(
            $request->query('format', 'pdf'),
            $data['title'],
            $data['sections'],
            $data['meta'] ?? [],
            $data['filename']
        );
    }

    /**
     * Build the title/sections/meta payload for a named report. Returns null
     * for an unknown report so the caller can 404.
     */
    public function reportData(string $report, Request $request): ?array
    {
        $money = fn ($v) => $this->exporter->money($v);
        $label = fn ($v) => $v ? ucwords(str_replace('_', ' ', $v)) : '-';

        return match ($report) {
            'daily-revenue' => (function () use ($request, $money, $label) {
                $date = $request->query('date') ?: now()->toDateString();
                $total = (float) Payment::whereDate('created_at', $date)->sum('amount');
                $totalInvoices = Invoice::whereDate('created_at', $date)->count();
                $paid = Invoice::whereDate('created_at', $date)->where('payment_status', 'paid')->count();
                $payments = Payment::with('patient')->whereDate('created_at', $date)->orderBy('created_at', 'desc')->get();

                return [
                    'title' => 'Daily Revenue Report',
                    'filename' => 'daily-revenue-' . $date,
                    'meta' => ['Report date' => $date],
                    'sections' => [
                        ['heading' => 'Summary', 'columns' => ['Metric', 'Value'], 'rows' => [
                            ['Total Revenue Collected', $money($total)],
                            ['Invoices Raised', $totalInvoices],
                            ['Invoices Fully Paid', $paid],
                            ['Outstanding Invoices', max(0, $totalInvoices - $paid)],
                        ]],
                        ['heading' => 'Payments Received', 'columns' => ['Time', 'Reference', 'Patient', 'Method', 'Amount'], 'rows' =>
                            $payments->map(fn ($p) => [
                                $p->created_at?->format('H:i'),
                                $p->reference ?? '-',
                                $p->patient ? trim($p->patient->first_name . ' ' . $p->patient->last_name) : '-',
                                $label($p->payment_method),
                                $money($p->amount),
                            ])->all(),
                        ],
                    ],
                ];
            })(),

            'revenue-trend' => (function () use ($request, $money) {
                $months = (int) ($request->query('months') ?? 6);
                $invoices = Invoice::where('created_at', '>=', now()->subMonths($months))->get(['created_at', 'total', 'payment_status']);
                $trend = $invoices->groupBy(fn ($i) => $i->created_at->format('Y-m'))
                    ->map(fn ($g, $month) => [
                        'month' => $month,
                        'paid' => (float) $g->where('payment_status', 'paid')->sum('total'),
                        'invoices' => $g->count(),
                    ])->sortKeys();

                return [
                    'title' => 'Revenue Trend Report',
                    'filename' => 'revenue-trend',
                    'meta' => ['Period' => 'Last ' . $months . ' months'],
                    'sections' => [[
                        'heading' => 'Monthly Revenue',
                        'columns' => ['Month', 'Revenue (paid)', 'Invoices'],
                        'rows' => $trend->map(fn ($row) => [$row['month'], $money($row['paid']), $row['invoices']])->values()->all(),
                    ]],
                ];
            })(),

            'treatment-stats' => (function () use ($label) {
                $stats = TreatmentPlan::select('status', \Illuminate\Support\Facades\DB::raw('count(*) as count'))->groupBy('status')->get();
                return [
                    'title' => 'Treatment Statistics Report',
                    'filename' => 'treatment-stats',
                    'meta' => ['Total plans' => $stats->sum('count')],
                    'sections' => [[
                        'heading' => 'Treatment Plans by Status',
                        'columns' => ['Status', 'Count'],
                        'rows' => $stats->map(fn ($r) => [$label($r->status), $r->count])->all(),
                    ]],
                ];
            })(),

            'lab-summary' => (function () use ($label) {
                $stats = DentalLabCase::select('status', \Illuminate\Support\Facades\DB::raw('count(*) as count'))->groupBy('status')->get();
                return [
                    'title' => 'Dental Lab Summary Report',
                    'filename' => 'lab-summary',
                    'meta' => ['Total lab cases' => $stats->sum('count')],
                    'sections' => [[
                        'heading' => 'Lab Cases by Status',
                        'columns' => ['Status', 'Count'],
                        'rows' => $stats->map(fn ($r) => [$label($r->status), $r->count])->all(),
                    ]],
                ];
            })(),

            'patient-summary' => (function () use ($money) {
                $total = Patient::count();
                $newThisMonth = Patient::whereYear('created_at', now()->year)->whereMonth('created_at', now()->month)->count();
                $byGender = Patient::select('gender', \Illuminate\Support\Facades\DB::raw('count(*) as count'))->groupBy('gender')->get();
                $roster = Patient::orderBy('hospital_id')->get();

                return [
                    'title' => 'Patient Summary Report',
                    'filename' => 'patient-summary',
                    'meta' => ['Generated' => now()->format('d M Y H:i')],
                    'sections' => [
                        ['heading' => 'Overview', 'columns' => ['Metric', 'Value'], 'rows' => [
                            ['Total Patients', $total],
                            ['New This Month', $newThisMonth],
                        ]],
                        ['heading' => 'By Gender', 'columns' => ['Gender', 'Count'], 'rows' =>
                            $byGender->map(fn ($g) => [ucfirst($g->gender ?: 'Unspecified'), $g->count])->all(),
                        ],
                        ['heading' => 'Patient Roster', 'columns' => ['Hospital ID', 'Name', 'Gender', 'Age', 'Phone', 'Type', 'Registered'], 'rows' =>
                            $roster->map(fn ($p) => [
                                $p->hospital_id,
                                trim($p->first_name . ' ' . $p->last_name),
                                ucfirst($p->gender ?: '-'),
                                $p->age,
                                $p->phone ?: '-',
                                ucfirst($p->patient_type ?: 'cash'),
                                $p->created_at?->format('Y-m-d'),
                            ])->all(),
                        ],
                    ],
                ];
            })(),

            default => null,
        };
    }
}
