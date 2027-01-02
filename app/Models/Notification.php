<?php

namespace App\Models;

use App\Enums\NotificationType;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;
use Illuminate\Support\Facades\Cache;

class Notification extends Model
{
    use HasFactory;

    protected static function booted(): void
    {
        $clearUnreadCache = function (Notification $notification): void {
            if ($notification->user_id) {
                Cache::forget('unread_notifs_' . $notification->user_id);
            }
        };

        static::created($clearUnreadCache);
        static::updated($clearUnreadCache);
        static::deleted($clearUnreadCache);
    }

    protected $fillable = [
        'user_id',
        'title',
        'message',
        'type',
        'is_read',
        'related_id',
        'related_type',
    ];

    protected function casts(): array
    {
        return [
            'type' => NotificationType::class,
            'is_read' => 'boolean',
        ];
    }

    // ==================== RELASI ====================

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function related(): MorphTo
    {
        return $this->morphTo();
    }
}