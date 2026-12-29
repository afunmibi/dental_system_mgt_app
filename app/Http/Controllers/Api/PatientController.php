<?php

namespace App\Http\Controllers\Api;

use App\Models\Patient;
use App\Services\PatientService;
use App\Services\ReportExportService;
use Illuminate\Http\Request;

class PatientController extends BaseController
{
    protected $patientService;
    protected $exporter;

    public function __construct(PatientService $patientService, ReportExportService $exporter)
    {
        $this->patientService = $patientService;
        $this->exporter = $exporter;
    }

    public function index(Request $request)
    {
        $query = Patient::query();
        if ($request->search) {
            $query->where(function($q) use ($request) {
                $q->where('hospital_id', 'like', "%{$request->search}%")
                  ->orWhere('first_name', 'like', "%{$request->search}%")
                  ->orWhere('last_name', 'like', "%{$request->search}%")
                  ->orWhere('phone', 'like', "%{$request->search}%");
            });
        }
        return $this->sendResponse($query->orderBy('created_at', 'desc')->paginate($request->per_page ?? 15));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'first_name' => 'required|string|max:100',
            'last_name' => 'required|string|max:100',
            'date_of_birth' => 'required|date|before:today',
            'gender' => 'required|in:male,female',
            'phone' => 'nullable|string|max:20',
            'email' => 'nullable|email|unique:patients,email',
            'address' => 'nullable|string|max:500',
            'emergency_contact_name' => 'nullable|string|max:100',
            'emergency_contact_phone' => 'nullable|string|max:20',
            'emergency_contact_relationship' => 'nullable|string|max:100',
            'blood_group' => 'nullable|string|max:5',
            'genotype' => 'nullable|string|max:5',
            'allergies' => 'nullable|string|max:500',
            'medical_history' => 'nullable|string',
            'dental_medical_history' => 'nullable|string',
            'referring_dentist' => 'nullable|string|max:200',
            'referral_reason' => 'nullable|string|max:500',
            'patient_type' => 'nullable|in:cash,hmo,insurance',
            'marital_status' => 'nullable|string|max:20',
            'occupation' => 'nullable|string|max:100',
        ]);

        $patient = $this->patientService->registerPatient($validated);
        return $this->sendResponse($patient, 'Patient registered', 201);
    }

    public function search(Request $request)
    {
        $q = $request->q ?? $request->search ?? '';
        $query = Patient::query();
        if ($q !== '') {
            $query->where(function($w) use ($q) {
                $w->where('hospital_id', 'like', "%{$q}%")
                  ->orWhere('first_name', 'like', "%{$q}%")
                  ->orWhere('last_name', 'like', "%{$q}%")
                  ->orWhere('phone', 'like', "%{$q}%");
            });
        }
        return $this->sendResponse($query->orderBy('first_name')->limit($request->limit ?? 20)->get());
    }

    public function show(Patient $patient)
    {
        $patient->load([
            'visits' => fn($q) => $q->orderBy('arrival_time', 'desc')->limit(10),
            'treatmentPlans',
            'invoices',
        ]);
        return $this->sendResponse($patient);
    }

    public function update(Request $request, Patient $patient)
    {
        $validated = $request->validate([
            'first_name' => 'required|string|max:100',
            'last_name' => 'required|string|max:100',
            'date_of_birth' => 'required|date|before:today',
            'gender' => 'required|in:male,female',
            'phone' => 'nullable|string|max:20',
            'email' => 'nullable|email|unique:patients,email,' . $patient->id,
            'address' => 'nullable|string|max:500',
            'emergency_contact_name' => 'nullable|string|max:100',
            'emergency_contact_phone' => 'nullable|string|max:20',
            'emergency_contact_relationship' => 'nullable|string|max:100',
            'blood_group' => 'nullable|string|max:5',
            'genotype' => 'nullable|string|max:5',
            'allergies' => 'nullable|string|max:500',
            'medical_history' => 'nullable|string',
            'dental_medical_history' => 'nullable|string',
            'marital_status' => 'nullable|string|max:20',
            'occupation' => 'nullable|string|max:100',
            'patient_type' => 'nullable|in:cash,hmo,insurance',
            'referring_dentist' => 'nullable|string|max:200',
            'referral_reason' => 'nullable|string|max:500',
        ]);

        $this->patientService->updatePatient($patient, $validated);
        return $this->sendResponse($patient->fresh(), 'Patient updated');
    }

    public function destroy(Patient $patient)
    {
        $patient->update(['is_active' => false]);
        return $this->sendResponse(null, 'Patient deactivated');
    }

    public function dentalHistory(Patient $patient)
    {
        $patient->load(['dentalCharts', 'treatmentPlans.items', 'labCases', 'xrayRequests']);
        return $this->sendResponse($patient);
    }

    /**
     * Build the title/sections/meta payload for one patient's clinical record,
     * shared by the download and email actions.
     */
    private function buildPatientReport(Patient $patient): array
    {
        $money = fn ($v) => $this->exporter->money($v);
        $label = fn ($v) => $v ? ucwords(str_replace('_', ' ', $v)) : '-';

        $patient->load([
            'visits' => fn ($q) => $q->orderBy('arrival_time', 'desc'),
            'treatmentPlans.items',
            'invoices.payments',
            'labCases',
        ]);

        $outstanding = (float) $patient->invoices->sum(fn ($inv) => $inv->balance);

        $sections = [
            ['heading' => 'Patient Details', 'columns' => ['Field', 'Value'], 'rows' => [
                ['Hospital ID', $patient->hospital_id],
                ['Full Name', $patient->full_name],
                ['Date of Birth', $patient->date_of_birth?->format('Y-m-d')],
                ['Age', $patient->age . ' years'],
                ['Gender', ucfirst($patient->gender ?: '-')],
                ['Phone', $patient->phone ?: '-'],
                ['Email', $patient->email ?: '-'],
                ['Address', $patient->address ?: '-'],
                ['Patient Type', ucfirst($patient->patient_type ?: 'cash')],
                ['Registered', $patient->created_at?->format('Y-m-d')],
            ]],
            ['heading' => 'Medical Information', 'columns' => ['Field', 'Value'], 'rows' => [
                ['Blood Group', $patient->blood_group ?: '-'],
                ['Genotype', $patient->genotype ?: '-'],
                ['Allergies', $patient->allergies ?: 'None recorded'],
                ['Medical History', $patient->medical_history ?: 'None recorded'],
                ['Dental History', $patient->dental_medical_history ?: 'None recorded'],
                ['Emergency Contact', trim(($patient->emergency_contact_name ?: '-') . ' ' . ($patient->emergency_contact_phone ?: ''))],
            ]],
            ['heading' => 'Visit History', 'columns' => ['Visit #', 'Date', 'Type', 'Complaint', 'Diagnosis', 'Status'], 'rows' =>
                $patient->visits->map(fn ($v) => [
                    $v->visit_number,
                    $v->arrival_time?->format('Y-m-d'),
                    $label($v->visit_type),
                    $v->complaint ?: '-',
                    $v->diagnosis ?: '-',
                    $label($v->status),
                ])->all(),
            ],
            ['heading' => 'Treatment Plans', 'columns' => ['Plan #', 'Date', 'Status', 'Items', 'Total'], 'rows' =>
                $patient->treatmentPlans->map(fn ($tp) => [
                    $tp->plan_number,
                    $tp->created_at?->format('Y-m-d'),
                    $label($tp->status),
                    $tp->items->count(),
                    $money($tp->total_cost),
                ])->all(),
            ],
            ['heading' => 'Billing', 'columns' => ['Invoice #', 'Date', 'Total', 'Paid', 'Balance', 'Status'], 'rows' =>
                $patient->invoices->map(fn ($inv) => [
                    $inv->invoice_number,
                    $inv->created_at?->format('Y-m-d'),
                    $money($inv->total),
                    $money($inv->paid_amount),
                    $money($inv->balance),
                    $label($inv->payment_status),
                ])->all(),
            ],
            ['heading' => 'Dental Lab Cases', 'columns' => ['Case #', 'Type', 'Tooth', 'Received', 'Due', 'Status'], 'rows' =>
                $patient->labCases->map(fn ($c) => [
                    $c->case_number,
                    $c->case_type,
                    $c->tooth_number ?: '-',
                    $c->received_date?->format('Y-m-d'),
                    $c->due_date?->format('Y-m-d') ?: '-',
                    $label($c->status),
                ])->all(),
            ],
        ];

        return [
            'title' => 'Patient Clinical Record',
            'sections' => $sections,
            'meta' => [
                'Patient' => $patient->full_name . ' (' . $patient->hospital_id . ')',
                'Outstanding balance' => $money($outstanding),
            ],
            'filename' => 'patient-' . $patient->hospital_id,
        ];
    }

    /**
     * Download a full clinical record for one patient as CSV or PDF.
     */
    public function report(Request $request, Patient $patient)
    {
        $data = $this->buildPatientReport($patient);

        return $this->exporter->respond(
            $request->query('format', 'pdf'),
            $data['title'],
            $data['sections'],
            $data['meta'],
            $data['filename']
        );
    }

    /**
     * Email a patient's clinical record as a PDF attachment. An address can be
     * supplied explicitly; otherwise the patient's email on file is used. When
     * neither exists the request is rejected rather than silently doing nothing.
     */
    public function emailReport(Request $request, Patient $patient)
    {
        $validated = $request->validate([
            'email' => 'nullable|email|max:150',
        ]);

        $recipient = $validated['email'] ?? $patient->email;

        if (!$recipient) {
            return $this->sendError(
                'No email address on file for this patient. Enter an address to send the report.',
                ['email' => ['An email address is required.']],
                422
            );
        }

        $data = $this->buildPatientReport($patient);

        try {
            \Illuminate\Support\Facades\Mail::to($recipient)->send(new \App\Mail\ReportMail(
                reportTitle: $data['title'] . ' - ' . $patient->full_name,
                recipientName: $patient->full_name,
                bodyLine: 'Please find attached the clinical record for ' . $patient->full_name
                    . ' (' . $patient->hospital_id . '), sent from ' . $this->exporter->hospital()['name'] . '.',
                pdfContents: $this->exporter->pdfBytes($data['title'], $data['sections'], $data['meta']),
                attachmentName: $data['filename'] . '.pdf',
                hospitalName: $this->exporter->hospital()['name'],
            ));
        } catch (\Throwable $e) {
            return $this->sendError('The report could not be emailed: ' . $e->getMessage(), [], 500);
        }

        return $this->sendResponse(['email' => $recipient], 'Report emailed to ' . $recipient);
    }
}
