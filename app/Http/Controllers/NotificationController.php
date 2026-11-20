<?php

namespace App\Http\Controllers;

use App\Models\Notification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Inertia\Inertia;

class NotificationController extends Controller
{
    /**
     * Daftar notifikasi pengguna
     */
    public function index(Request $request)
    {
        $userId = $request->user()->id;

        $notifications = Notification::where('user_id', $userId)
            ->orderBy('created_at', 'desc')
            ->limit(50)
            ->get();

        // Tandai semua notifikasi belum dibaca milik user sebagai dibaca
        Notification::where('user_id', $userId)
            ->where('is_read', false)
            ->update(['is_read' => true]);

        // Invalidate cache unread count agar badge navbar langsung update
        Cache::forget('unread_notifs_' . $userId);

        return Inertia::render('Notification/Index', [
            'notifications' => $notifications,
        ]);
    }
}