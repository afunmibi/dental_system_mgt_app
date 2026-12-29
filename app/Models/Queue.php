<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Traits\Auditable;

class Queue extends Model
{
    use Auditable;

    protected $fillable = [
        'queue_number', 'visit_id', 'patient_id', 'department',
        'assigned_to', 'priority', 'status', 'position',
        'called_at', 'started_at', 'completed_at', 'notes',
    ];

    protected function casts(): array { return ['called_at' => 'datetime', 'started_at' => 'datetime', 'completed_at' => 'datetime']; }

    public function patient() { return $this->belongsTo(Patient::class); }
    public function visit() { return $this->belongsTo(Visit::class); }
    public function doctor() { return $this->belongsTo(User::class, 'assigned_to'); }

    public static function generateQueueNumber(string $department): string
    {
        $prefix = 'DSH-Q-' . strtoupper(substr($department, 0, 3));
        $last = static::where('queue_number', 'like', $prefix . '-%')->whereDate('created_at', today())->orderBy('id', 'desc')->first();
        $num = $last ? intval(substr($last->queue_number, -3)) + 1 : 1;
        return $prefix . '-' . str_pad($num, 3, '0', STR_PAD_LEFT);
    }
}
