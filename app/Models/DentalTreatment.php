<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Traits\Auditable;

class DentalTreatment extends Model
{
    use Auditable;

    protected $fillable = ['name', 'category', 'description', 'fee', 'is_active'];

    protected function casts(): array { return ['fee' => 'decimal:2', 'is_active' => 'boolean']; }
}
