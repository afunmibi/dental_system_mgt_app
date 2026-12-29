<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AuditLog extends Model
{
    protected $fillable = [
        'user_id', 'action', 'description',
        'auditable_type', 'auditable_id',
        'ip_address', 'user_agent',
    ];

    public static function log(string $action, string $modelType, $modelId, $userId = null, array $data = [])
    {
        return static::create([
            'user_id' => $userId ?? auth()->id(),
            'action' => $action,
            'description' => $data['description'] ?? $action . ' on ' . class_basename($modelType) . ' #' . $modelId,
            'auditable_type' => $modelType,
            'auditable_id' => $modelId,
            'ip_address' => request()->ip(),
            'user_agent' => request()->userAgent(),
        ]);
    }
}
