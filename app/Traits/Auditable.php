<?php

namespace App\Traits;

use App\Models\AuditLog;

trait Auditable
{
    public static function bootAuditable(): void
    {
        static::created(function ($model) {
            self::logAudit('create', $model);
        });
        static::updated(function ($model) {
            self::logAudit('update', $model);
        });
        static::deleted(function ($model) {
            self::logAudit('delete', $model);
        });
    }

    protected static function logAudit(string $action, $model): void
    {
        try {
            AuditLog::create([
                'user_id' => auth()->id(),
                'action' => $action . '_' . strtolower(class_basename($model)),
                'description' => $model->getAuditDescription(),
                'auditable_type' => get_class($model),
                'auditable_id' => $model->id,
                'ip_address' => request()->ip(),
                'user_agent' => request()->userAgent(),
            ]);
        } catch (\Exception $e) {}
    }

    public function getAuditDescription(): string
    {
        return strtolower(class_basename($this)) . ' ID: ' . $this->id;
    }
}
