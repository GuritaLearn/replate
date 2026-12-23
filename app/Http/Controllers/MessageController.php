<?php

namespace App\Http\Controllers;

use App\Enums\NotificationType;
use App\Enums\ProductStatus;
use App\Events\MessageSent;
use App\Models\Message;
use App\Models\Notification;
use App\Models\Product;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;

class MessageController extends Controller
{
    /**
     * Inbox — daftar percakapan
     * Menggunakan eager loading untuk menghindari N+1 query
     */
    public function index(Request $request)
    {
        $userId = $request->user()->id;

        // Ambil semua pesan dengan relasi eager-loaded sekaligus
        $messages = Message::where('sender_id', $userId)
            ->orWhere('receiver_id', $userId)
            ->with(['sender:id,name,profile_photo', 'receiver:id,name,profile_photo', 'product:id,title,photo'])
            ->orderBy('created_at', 'desc')
            ->get();

        // Kumpulkan seluruh partner/product ID unik terlebih dahulu, lalu ambil sekaligus
        $partnerIds = $messages->map(function ($msg) use ($userId) {
            return $msg->sender_id === $userId ? $msg->receiver_id : $msg->sender_id;
        })->unique()->filter()->values();

        $productIds = $messages->pluck('product_id')->unique()->filter()->values();

        // Preload semua user & product yang dibutuhkan (2 query saja)
        $partnerMap = User::whereIn('id', $partnerIds)->get()->keyBy('id');
        $productMap = Product::whereIn('id', $productIds)->get()->keyBy('id');

        $conversations = $messages
            ->groupBy(function ($msg) use ($userId) {
                $partnerId = $msg->sender_id === $userId ? $msg->receiver_id : $msg->sender_id;
                $productId = $msg->product_id ?? 0;
                return $partnerId . '-' . $productId;
            })
            ->map(function ($msgs) use ($userId, $partnerMap, $productMap) {
                $latest    = $msgs->first();
                $partnerId = $latest->sender_id === $userId ? $latest->receiver_id : $latest->sender_id;
                $unread    = $msgs->where('receiver_id', $userId)->where('is_read', false)->count();

                return [
                    'partner'        => $partnerMap->get($partnerId),
                    'product'        => $latest->product_id ? $productMap->get($latest->product_id) : null,
                    'latest_message' => $latest->body,
                    'latest_time'    => $latest->created_at,
                    'unread'         => $unread,
                    'partner_id'     => $partnerId,
                    'product_id'     => $latest->product_id,
                ];
            })
            ->values();

        return Inertia::render('Chat/Index', [
            'conversations' => $conversations,
        ]);
    }

    /**
     * Percakapan dengan user tertentu (opsional: tentang produk tertentu)
     */
    public function show(Request $request, User $partner, ?Product $product = null)
    {
        $userId = $request->user()->id;
        $productId = $product?->id;

        $query = Message::where(function ($q) use ($userId, $partner) {
                $q->where('sender_id', $userId)->where('receiver_id', $partner->id);
            })
            ->orWhere(function ($q) use ($userId, $partner) {
                $q->where('sender_id', $partner->id)->where('receiver_id', $userId);
            });

        if ($productId) {
            $query->where('product_id', $productId);
        }

        $messages = $query->orderBy('created_at', 'asc')->get()->load('sender');

        // Tandai pesan sebagai dibaca
        Message::where('sender_id', $partner->id)
            ->where('receiver_id', $userId)
            ->where('is_read', false)
            ->when($productId, fn($q) => $q->where('product_id', $productId))
            ->update(['is_read' => true]);

        return Inertia::render('Chat/Show', [
            'partner' => $partner,
            'product' => $product,
            'messages' => $messages,
        ]);
    }

    /**
     * Kirim pesan
     */
    public function store(Request $request, User $partner)
    {
        $validated = $request->validate([
            'body' => 'required|string|max:1000',
            'product_id' => 'nullable|exists:products,id',
        ]);

        $productId = $validated['product_id'] ?? null;

        if ($productId !== null) {
            $product = Product::findOrFail($productId);

            if (! in_array($product->user_id, [$request->user()->id, $partner->id], true)) {
                return response()->json([
                    'message' => 'Percakapan ini tidak terkait dengan produk tersebut.',
                ], 422);
            }

            if (in_array($product->status, [
                ProductStatus::SOLD,
                ProductStatus::BARTERED,
                ProductStatus::DONATED,
                ProductStatus::TIMEOUT_STAGE_3,
                ProductStatus::TRANSFERRED,
                ProductStatus::DIALIHKAN_KE_MITRA,
                ProductStatus::CANCELLED,
            ], true)) {
                return response()->json([
                    'code' => 'product_chat_closed',
                    'message' => 'Produk ini sudah tidak tersedia untuk transaksi. Chat produk ini ditutup.',
                ], 409);
            }
        }

        $message = Message::create([
            'sender_id'   => $request->user()->id,
            'receiver_id' => $partner->id,
            'product_id'  => $productId,
            'body'        => $validated['body'],
        ]);

        // Load relasi sender agar tersedia di broadcastWith()
        $message->load('sender');

        // Broadcast pesan ke channel private penerima (real-time via Reverb)
        try {
            event(new MessageSent($message));
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::warning('Broadcast pesan gagal (Reverb offline): ' . $e->getMessage());
        }

        // Notifikasi ke penerima (NotificationObserver akan broadcast otomatis)
        Notification::create([
            'user_id'      => $partner->id,
            'title'        => 'Pesan baru dari ' . $request->user()->name,
            'message'      => substr($validated['body'], 0, 80) . (strlen($validated['body']) > 80 ? '...' : ''),
            'type'         => NotificationType::CHAT,
            'related_id'   => $message->id,
            'related_type' => Message::class,
        ]);

        // Return JSON agar frontend bisa kirim via axios tanpa full-page redirect
        return response()->json([
            'message' => $message,
        ]);
    }

    /**
     * Mulai chat dari halaman produk
     */
    public function startFromProduct(Request $request, Product $product)
    {
        if ($product->user_id === $request->user()->id) {
            return back()->with('error', 'Tidak bisa chat dengan diri sendiri.');
        }

        return redirect()->route('chat.show', [$product->user_id, $product->id]);
    }
}