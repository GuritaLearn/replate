<?php

namespace App\Http\Controllers;

use App\Enums\BarterOfferStatus;
use App\Enums\NotificationType;
use App\Enums\ProductStatus;
use App\Enums\TransactionMode;
use App\Enums\TransactionStatus;
use App\Enums\TransactionType;
use App\Models\BarterOffer;
use App\Models\Notification;
use App\Models\Product;
use App\Models\Transaction;
use App\Services\EmailNotificationService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class BarterOfferController extends Controller
{
    public function __construct(
        protected EmailNotificationService $emailService
    ) {}
    /**
     * Form ajukan barter
     */
    public function create(Request $request, Product $product)
    {
        $user = $request->user();
        if ($user->isAdmin()) {
            return redirect()->route('admin.dashboard');
        }
        if ($user->isPartner()) {
            return redirect()->route('partner.dashboard');
        }

        $statusValue = $product->status instanceof \BackedEnum ? $product->status->value : (string) $product->status;
        if (!in_array($statusValue, [ProductStatus::ACTIVE->value, ProductStatus::TIMEOUT_STAGE_1->value, 'active', 'timeout_stage_1'], true) || $product->isExpiredOnMarketplace()) {
            return redirect()->route('products.show', $product->id)->with('error', 'Produk sudah tidak tersedia untuk barter.');
        }

        return Inertia::render('Barter/Create', [
            'product' => $product->load('user'),
        ]);
    }

    /**
     * Simpan tawaran barter
     */
    public function store(Request $request, Product $product)
    {
        $user = $request->user();

        if ($user->isAdmin() || $user->isPartner()) {
            return back()->with('error', 'Akun admin atau mitra tidak dapat mengajukan barter.');
        }

        // Tidak bisa barter produk sendiri
        if ($product->user_id === $user->id) {
            return back()->with('error', 'Tidak bisa membarter produk sendiri.');
        }

        $statusValue = $product->status instanceof \BackedEnum ? $product->status->value : (string) $product->status;
        if (!in_array($statusValue, [ProductStatus::ACTIVE->value, ProductStatus::TIMEOUT_STAGE_1->value, 'active', 'timeout_stage_1'])) {
            return back()->with('error', 'Produk sudah tidak tersedia.');
        }

        if ($product->isExpiredOnMarketplace()) {
            return back()->with('error', 'Batas waktu tayang produk telah habis.');
        }

        $modeValue = $product->transaction_mode instanceof \BackedEnum ? $product->transaction_mode->value : (string) $product->transaction_mode;
        if (!in_array($modeValue, ['barter', 'sell_and_barter', TransactionMode::BARTER->value, TransactionMode::SELL_AND_BARTER->value])) {
            return back()->with('error', 'Produk ini tidak menerima barter.');
        }

        // Hitung sisa stok yang tersedia (dikurangi transaksi pending/confirmed)
        $reservedQty = (int) Transaction::where('product_id', $product->id)
            ->whereIn('status', [TransactionStatus::PENDING, TransactionStatus::CONFIRMED])
            ->sum('quantity');

        $availableQty = max(0, (int) ($product->quantity ?? 1) - $reservedQty);

        if ($availableQty <= 0) {
            return back()->with('error', "Seluruh stok produk \"{$product->title}\" sedang dalam proses transaksi.");
        }

        $validated = $request->validate([
            'quantity' => 'nullable|integer|min:1|max:' . max(1, $availableQty),
            'offer_description' => 'required|string',
            'offer_photo' => 'nullable|image|max:2048',
        ]);

        $photoPath = null;
        if ($request->hasFile('offer_photo')) {
            $photoPath = $request->file('offer_photo')->store('barter-offers', 'public');
        }

        $barterQty = (int) ($validated['quantity'] ?? 1);

        $offer = BarterOffer::create([
            'product_id' => $product->id,
            'offerer_id' => $user->id,
            'quantity' => $barterQty,
            'offer_description' => $validated['offer_description'],
            'offer_photo' => $photoPath,
            'status' => BarterOfferStatus::PENDING,
        ]);

        // Notifikasi ke penjual
        Notification::create([
            'user_id' => $product->user_id,
            'title' => 'Tawaran barter masuk!',
            'message' => "{$user->name} menawarkan \"{$validated['offer_description']}\" untuk barter {$barterQty} {$product->unit} \"{$product->title}\".",
            'type' => NotificationType::BARTER_OFFER,
            'related_id' => $offer->id,
            'related_type' => BarterOffer::class,
        ]);

        // Pause timer produk selama negosiasi (max 12 jam)
        if (!$product->timer_paused) {
            $product->update([
                'timer_paused' => true,
                'timer_paused_at' => now(),
            ]);
        }

        $this->emailService->sendBarterOfferReceived($offer);

        return redirect("/products/{$product->id}")
            ->with('success', 'Tawaran barter terkirim! Menunggu respon penjual.');
    }

    /**
     * Daftar tawaran barter untuk produk saya
     */
    public function index(Request $request)
    {
        $user = $request->user();
        if ($user->isAdmin()) {
            return redirect()->route('admin.dashboard');
        }
        if ($user->isPartner()) {
            return redirect()->route('partner.dashboard');
        }

        // Tawaran yang masuk ke produk saya
        $incoming = BarterOffer::with(['product', 'offerer'])
            ->whereHas('product', function ($q) use ($user) {
                $q->where('user_id', $user->id);
            })
            ->orderBy('created_at', 'desc')
            ->get();

        // Tawaran yang saya kirim
        $outgoing = BarterOffer::with(['product', 'product.user'])
            ->where('offerer_id', $user->id)
            ->orderBy('created_at', 'desc')
            ->get();

        return Inertia::render('Barter/Index', [
            'incoming' => $incoming,
            'outgoing' => $outgoing,
        ]);
    }

    /**
     * Penjual setujui barter
     */
    public function accept(Request $request, BarterOffer $offer)
    {
        $user = $request->user();

        // Hanya pemilik produk yang bisa setujui
        if ($offer->product->user_id !== $user->id) {
            return back()->with('error', 'Anda tidak memiliki akses.');
        }

        if ($offer->status !== BarterOfferStatus::PENDING) {
            return back()->with('error', 'Tawaran sudah diproses.');
        }

        try {
            $transaction = \Illuminate\Support\Facades\DB::transaction(function () use ($offer, $user) {
                $lockedOffer = BarterOffer::where('id', $offer->id)->lockForUpdate()->firstOrFail();
                $lockedProduct = Product::where('id', $lockedOffer->product_id)->lockForUpdate()->firstOrFail();

                $barterQty = max(1, (int) ($lockedOffer->quantity ?? 1));

                // Cek sisa stok yang tersedia (dikurangi transaksi pending/confirmed) dengan lock
                $reservedQty = (int) Transaction::where('product_id', $lockedProduct->id)
                    ->whereIn('status', [TransactionStatus::PENDING, TransactionStatus::CONFIRMED])
                    ->lockForUpdate()
                    ->sum('quantity');

                $availableQty = max(0, (int) ($lockedProduct->quantity ?? 1) - $reservedQty);

                if ($barterQty > $availableQty) {
                    throw new \RuntimeException("Sisa stok tersedia ({$availableQty} {$lockedProduct->unit}) tidak mencukupi untuk memenuhi barter ini.");
                }

                // Setujui tawaran ini
                $lockedOffer->update(['status' => BarterOfferStatus::ACCEPTED]);

                // Buat transaksi barter (status CONFIRMED, stok akan resmi dikurangi saat barang diterima di complete())
                $tx = Transaction::create([
                    'product_id' => $lockedOffer->product_id,
                    'buyer_id' => $lockedOffer->offerer_id,
                    'seller_id' => $user->id,
                    'type' => TransactionType::BARTER,
                    'status' => TransactionStatus::CONFIRMED,
                    'quantity' => $barterQty,
                    'notes' => "Jumlah barter: {$barterQty} {$lockedProduct->unit}",
                    'barter_notes' => $lockedOffer->offer_description,
                ]);

                // Hitung sisa stok tersedia setelah transaksi barter ini disetujui
                $remainingAvailable = $availableQty - $barterQty;

                if ($remainingAvailable <= 0) {
                    // Tolak semua tawaran pending lain jika stok habis tereservasi
                    BarterOffer::where('product_id', $lockedOffer->product_id)
                        ->where('id', '!=', $lockedOffer->id)
                        ->where('status', BarterOfferStatus::PENDING)
                        ->update(['status' => BarterOfferStatus::REJECTED]);
                } else {
                    // Tolak tawaran pending lain yang meminta jumlah melebihi sisa stok
                    BarterOffer::where('product_id', $lockedOffer->product_id)
                        ->where('id', '!=', $lockedOffer->id)
                        ->where('status', BarterOfferStatus::PENDING)
                        ->where('quantity', '>', $remainingAvailable)
                        ->update(['status' => BarterOfferStatus::REJECTED]);
                }

                // Unpause timer produk karena negosiasi barter telah disepakati
                if ($lockedProduct->timer_paused) {
                    $lockedProduct->update([
                        'timer_paused' => false,
                        'timer_paused_at' => null,
                    ]);
                }

                return $tx;
            });
        } catch (\RuntimeException $e) {
            return back()->with('error', $e->getMessage());
        }

        // Notifikasi ke pembarter
        Notification::create([
            'user_id' => $offer->offerer_id,
            'title' => 'Barter disetujui!',
            'message' => "Tawaran barter Anda ({$barterQty} {$product->unit}) untuk \"{$product->title}\" telah disetujui. Silakan tukar produk.",
            'type' => NotificationType::BARTER_OFFER,
            'related_id' => $transaction->id,
            'related_type' => Transaction::class,
        ]);

        return redirect("/transactions/{$transaction->id}");
    }

    /**
     * Penjual tolak barter
     */
    public function reject(Request $request, BarterOffer $offer)
    {
        if ($offer->product->user_id !== $request->user()->id) {
            return back()->with('error', 'Anda tidak memiliki akses.');
        }

        if ($offer->status !== BarterOfferStatus::PENDING) {
            return back()->with('error', 'Tawaran sudah diproses.');
        }

        $offer->update(['status' => BarterOfferStatus::REJECTED]);

        // Cek apakah masih ada tawaran barter pending lain untuk produk ini
        $hasPendingOffers = BarterOffer::where('product_id', $offer->product_id)
            ->where('status', BarterOfferStatus::PENDING)
            ->exists();

        // Unpause timer jika semua tawaran barter telah ditolak
        if (!$hasPendingOffers && $offer->product->timer_paused) {
            $offer->product->update([
                'timer_paused' => false,
                'timer_paused_at' => null,
            ]);
        }

        // Notifikasi ke pembarter
        Notification::create([
            'user_id' => $offer->offerer_id,
            'title' => 'Barter ditolak',
            'message' => "Tawaran barter Anda untuk \"{$offer->product->title}\" ditolak oleh penjual.",
            'type' => NotificationType::BARTER_OFFER,
            'related_id' => $offer->id,
            'related_type' => BarterOffer::class,
        ]);

        return back()->with('success', 'Tawaran ditolak.');
    }
}