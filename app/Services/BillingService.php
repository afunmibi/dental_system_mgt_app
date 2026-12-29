<?php

namespace App\Services;

use App\Models\Invoice;
use App\Models\InvoiceItem;
use App\Models\Payment;
use App\Models\Visit;
use App\Models\Patient;
use Illuminate\Support\Facades\DB;

class BillingService
{
    public function createInvoice(Visit $visit, Patient $patient, array $items): Invoice
    {
        return DB::transaction(function () use ($visit, $patient, $items) {
            $subtotal = collect($items)->sum(fn($item) => $item['unit_price'] * $item['quantity']);

            $invoice = Invoice::create([
                'invoice_number' => Invoice::generateInvoiceNumber(),
                'visit_id' => $visit->id,
                'patient_id' => $patient->id,
                'subtotal' => $subtotal,
                'discount' => 0, 'tax' => 0, 'total' => $subtotal,
                'payment_status' => 'pending',
            ]);

            foreach ($items as $item) {
                InvoiceItem::create([
                    'invoice_id' => $invoice->id,
                    'item_type' => $item['item_type'],
                    'description' => $item['description'],
                    'quantity' => $item['quantity'],
                    'unit_price' => $item['unit_price'],
                    'total' => $item['unit_price'] * $item['quantity'],
                    'billable_type' => $item['billable_type'] ?? null,
                    'billable_id' => $item['billable_id'] ?? null,
                ]);
            }

            return $invoice;
        });
    }

    public function recordPayment(Invoice $invoice, array $data): Payment
    {
        return DB::transaction(function () use ($invoice, $data) {
            $ref = $data['reference'] ?? 'PAY-' . ($invoice->invoice_number ?? 'INV' . $invoice->id) . '-' . now()->format('YmdHis');

            $payment = Payment::create([
                'invoice_id' => $invoice->id,
                'patient_id' => $invoice->patient_id,
                'amount' => $data['amount'],
                'payment_method' => $data['payment_method'],
                'reference' => $ref,
                'bank_name' => $data['bank_name'] ?? null,
                'notes' => $data['notes'] ?? null,
            ]);

            $totalPaid = $invoice->payments()->sum('amount');
            $invoice->update([
                'payment_status' => $totalPaid >= $invoice->total ? 'paid' : 'partial',
                'paid_at' => $totalPaid >= $invoice->total ? now() : null,
            ]);

            return $payment;
        });
    }
}
