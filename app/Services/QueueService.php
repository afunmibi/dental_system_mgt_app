<?php

namespace App\Services;

use App\Models\Queue;
use App\Models\Visit;
use App\Models\Patient;
use Illuminate\Support\Facades\DB;

class QueueService
{
    public function createQueue(Visit $visit, Patient $patient, string $department, ?int $assignedTo = null, string $priority = 'normal'): Queue
    {
        return DB::transaction(function () use ($visit, $patient, $department, $assignedTo, $priority) {
            $lastPosition = Queue::where('department', $department)->whereDate('created_at', today())->max('position') ?? 0;

            return Queue::create([
                'queue_number' => Queue::generateQueueNumber($department),
                'visit_id' => $visit->id, 'patient_id' => $patient->id,
                'department' => $department, 'assigned_to' => $assignedTo,
                'priority' => $priority, 'status' => 'waiting',
                'position' => $lastPosition + 1,
            ]);
        });
    }

    public function startService(Queue $queue, int $userId): Queue
    {
        return DB::transaction(function () use ($queue, $userId) {
            $queue->update([
                'status' => 'in_progress',
                'called_at' => $queue->called_at ?? now(),
                'started_at' => now(),
                'assigned_to' => $userId,
            ]);
            return $queue->fresh();
        });
    }

    public function completeService(Queue $queue, int $userId, ?string $notes = null): Queue
    {
        return DB::transaction(function () use ($queue, $userId, $notes) {
            $queue->update(['status' => 'completed', 'completed_at' => now(), 'notes' => $notes]);
            return $queue->fresh();
        });
    }
}
