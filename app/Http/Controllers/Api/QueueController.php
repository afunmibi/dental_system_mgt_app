<?php

namespace App\Http\Controllers\Api;

use App\Models\Queue;
use App\Models\User;
use App\Models\Role;
use App\Services\QueueService;
use Illuminate\Http\Request;

class QueueController extends BaseController
{
    protected $queueService;

    public function __construct(QueueService $queueService)
    {
        $this->queueService = $queueService;
    }

    public function index(Request $request)
    {
        $query = Queue::with(['patient', 'visit', 'doctor']);
        if ($request->department) $query->where('department', $request->department);
        return $this->sendResponse($query->whereIn('status', ['waiting', 'in_progress'])->orderBy('position')->get());
    }

    public function call($id)
    {
        // Route through QueueService so started_at and assigned_to stay consistent.
        return $this->sendResponse(
            $this->queueService->startService(Queue::findOrFail($id), auth()->id()),
            'Patient called'
        );
    }

    public function skip($id)
    {
        Queue::findOrFail($id)->update(['status' => 'skipped']);
        return $this->sendResponse(null, 'Patient skipped');
    }

    public function complete($id)
    {
        return $this->sendResponse($this->queueService->completeService(Queue::findOrFail($id), auth()->id()));
    }

    public function doctors()
    {
        $roleIds = Role::whereIn('slug', ['dentist', 'admin'])->pluck('id');
        return $this->sendResponse(User::whereIn('role_id', $roleIds)->where('is_active', true)->get(['id', 'name', 'specialization']));
    }
}
