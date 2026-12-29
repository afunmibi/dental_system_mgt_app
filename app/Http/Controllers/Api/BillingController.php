<?php

namespace App\Http\Controllers\Api;

use App\Models\Invoice;
use App\Models\Payment;
use App\Models\ServiceCharge;
use App\Models\Visit;
use App\Services\BillingService;
use Illuminate\Http\Request;

class BillingController extends BaseController
{
    protected $billingService;

    public function __construct(BillingService $billingService)
    {
        $this->billingService = $billingService;
    }

    public function index(Request $request)
    {
        $query = Invoice::with(['patient', 'visit', 'payments']);
        if ($request->payment_status) $query->where('payment_status', $request->payment_status);
        if ($request->from) $query->whereDate('created_at', '>=', $request->from);
        if ($request->to) $query->whereDate('created_at', '<=', $request->to);
        return $this->sendResponse($query->orderBy('created_at', 'desc')->paginate(20));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'visit_id' => 'required|exists:visits,id',
            'items' => 'required|array|min:1',
            'items.*.item_type' => 'required|string',
            'items.*.description' => 'required|string',
            'items.*.quantity' => 'required|integer|min:1',
            'items.*.unit_price' => 'required|numeric|min:0',
            'discount' => 'nullable|numeric|min:0',
        ]);

        $visit = Visit::with('patient')->findOrFail($validated['visit_id']);
        $invoice = $this->billingService->createInvoice($visit, $visit->patient, $validated['items']);

        if (($validated['discount'] ?? 0) > 0) {
            $invoice->update(['discount' => $validated['discount'], 'total' => $invoice->total - $validated['discount']]);
        }

        return $this->sendResponse($invoice->load(['patient', 'items']), 'Invoice created', 201);
    }

    public function show(Invoice $invoice)
    {
        return $this->sendResponse($invoice->load(['patient', 'visit', 'items', 'payments']));
    }

    public function unpaidInvoices()
    {
        return $this->sendResponse(Invoice::with('patient')
            ->whereIn('payment_status', ['pending', 'partial'])
            ->orderBy('created_at', 'desc')->get());
    }

    public function printInvoice(Request $request, Invoice $invoice)
    {
        $invoice->load(['patient', 'items', 'payments']);
        return $this->sendResponse($invoice, 'Invoice ready for printing');
    }

    public function recordPayment(Request $request, Invoice $invoice)
    {
        $payment = $this->billingService->recordPayment($invoice, $request->validate([
            'amount' => 'required|numeric|min:0.01',
            'payment_method' => 'required|in:cash,card,transfer,cheque,insurance,bank_transfer',
            'bank_name' => 'nullable|string|max:100',
            'notes' => 'nullable|string',
        ]));
        return $this->sendResponse($payment->load('invoice'), 'Payment recorded');
    }

    public function storeServiceCharge(Request $request)
    {
        $serviceCharge = ServiceCharge::create($request->validate([
            'name' => 'required|string|max:100',
            'type' => 'required|string|max:50',
            'amount' => 'required|numeric|min:0',
        ]));
        return $this->sendResponse($serviceCharge, 'Service charge created', 201);
    }

    public function transactions(Request $request)
    {
        $query = Payment::with(['patient', 'invoice']);
        if ($request->from) $query->whereDate('created_at', '>=', $request->from);
        if ($request->to) $query->whereDate('created_at', '<=', $request->to);
        return $this->sendResponse($query->orderBy('created_at', 'desc')->paginate(20));
    }

    public function serviceCharges()
    {
        return $this->sendResponse(ServiceCharge::where('is_active', true)->get());
    }

    public function updateServiceCharge(Request $request, ServiceCharge $serviceCharge)
    {
        $serviceCharge->update($request->validate(['amount' => 'required|numeric|min:0']));
        return $this->sendResponse($serviceCharge, 'Service charge updated');
    }
}
