<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class InvoiceItem extends Model
{
    protected $fillable = [
        'invoice_id', 'item_type', 'description',
        'quantity', 'unit_price', 'total',
        'billable_type', 'billable_id',
    ];

    protected function casts(): array { return ['unit_price' => 'decimal:2', 'total' => 'decimal:2']; }

    public function invoice() { return $this->belongsTo(Invoice::class); }
}
