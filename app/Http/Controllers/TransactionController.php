<?php

namespace App\Http\Controllers;

use App\Enums\BarterOfferStatus;
use App\Enums\NotificationType;
use App\Enums\ProductStatus;
use App\Enums\ReportReason;
use App\Enums\ReportStatus;
use App\Enums\TransactionMode;
use App\Enums\TransactionStatus;
use App\Enums\TransactionType;
use App\Models\BarterOffer;
use App\Models\Notification;
use App\Models\PartnerProfile;
use App\Models\PointHistory;
use App\Models\Product;
use App\Models\Report;
use App\Models\Review;
use App\Models\Transaction;
use App\Models\User;
use App\Services\EmailNotificationService;
use App\Services\ImageService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class TransactionController extends Controller
{
    public function __construct(
        protected ImageService $imageService,
        protected EmailNotificationService $emailService
    ) {}
    /**
     * Beli produk
     */
    public function buy(Request $request, Product $product)
    {
        $user = $request->user();

        if ($user->isAdmin() || $user->isPartner()) {
            return back()->with('error', 'Akun admin atau mitra tidak dapat melakukan pembelian.');
        }

        // Tidak bisa beli produk sendiri
        if ($product->user_id === $user->id) {
            return back()->with('error', 'Tidak bisa membeli produk sendiri.');
        }

        $requestQty = (int) $request->input('quantity', 1);
        if ($requestQty < 1) {
            $requestQty = 1;
        }

        $unitPrice = (int) ($product->discounted_price ?? $product->price ?? 0);
        $totalPrice = (int) round($unitPrice * $requestQty);

        // Validasi stok dilakukan di dalam DB::transaction + lockForUpdate()
        // agar tidak terjadi race condition ketika banyak user membeli bersamaan.
        $result = DB::transaction(function () use ($product, $user, $requestQty, $totalPrice) {
            // Lock baris produk untuk mencegah race condition
            $lockedProduct = Product::lockForUpdate()->find($product->id);

            // Validasi status produk (di dalam lock agar konsisten)
            if (!in_array($lockedProduct->status, [ProductStatus::ACTIVE, ProductStatus::TIMEOUT_STAGE_1])) {
                return ['error' => 'Produk sudah tidak tersedia.'];
            }

            // Validasi mode transaksi
            if (!in_array($lockedProduct->transaction_mode, [TransactionMode::SELL, TransactionMode::SELL_AND_BARTER])) {
                return ['error' => 'Produk ini tidak dijual.'];
            }

            // Hitung sisa stok di dalam lock agar atomic
            $reservedQty = (int) Transaction::where('product_id', $lockedProduct->id)
                ->whereIn('status', [TransactionStatus::PENDING, TransactionStatus::CONFIRMED])
                ->sum('quantity');

            $totalStock = (int) ($lockedProduct->quantity ?? 1);
            $availableQty = max(0, $totalStock - $reservedQty);

            if ($availableQty <= 0) {
                return ['error' => "Seluruh stok produk \"{$lockedProduct->title}\" ({$totalStock} {$lockedProduct->unit}) sedang dalam proses transaksi oleh pembeli lain."];
            }

            if ($requestQty > $availableQty) {
                return ['error' => "Jumlah yang diminta ({$requestQty} {$lockedProduct->unit}) melebihi sisa stok yang tersedia ({$availableQty} {$lockedProduct->unit})."];
            }

            $remainingAfter = $availableQty - $requestQty;
            $remainingInfo = $remainingAfter > 0
                ? " Sisa stok tersedia untuk pembeli lain: {$remainingAfter} {$lockedProduct->unit}."
                : " Seluruh stok ({$totalStock} {$lockedProduct->unit}) kini telah dipesan.";

            $tx = Transaction::create([
                'product_id' => $lockedProduct->id,
                'buyer_id' => $user->id,
                'seller_id' => $lockedProduct->user_id,
                'type' => TransactionType::SALE,
                'status' => TransactionStatus::PENDING,
                'price' => $totalPrice,
                'quantity' => $requestQty,
            ]);

            // Notifikasi informatif ke penjual
            Notification::create([
                'user_id' => $lockedProduct->user_id,
                'title' => "Pesanan Masuk ({$requestQty} {$lockedProduct->unit})",
                'message' => "{$user->name} memesan {$requestQty} {$lockedProduct->unit} \"{$lockedProduct->title}\" seharga Rp " . number_format($totalPrice, 0, ',', '.') . ".{$remainingInfo}",
                'type' => NotificationType::TRANSACTION,
                'related_id' => $tx->id,
                'related_type' => Transaction::class,
            ]);

            // Notifikasi informatif ke pembeli
            Notification::create([
                'user_id' => $user->id,
                'title' => 'Pesanan Berhasil Diajukan',
                'message' => "Pesanan Anda untuk {$requestQty} {$lockedProduct->unit} \"{$lockedProduct->title}\" (Rp " . number_format($totalPrice, 0, ',', '.') . ") telah dikirim ke penjual. Menunggu konfirmasi penjual.",
                'type' => NotificationType::TRANSACTION,
                'related_id' => $tx->id,
                'related_type' => Transaction::class,
            ]);

            return ['transaction' => $tx];
        });

        // Jika result berupa error dari dalam lock
        if (isset($result['error'])) {
            return back()->with('error', $result['error']);
        }

        $this->emailService->sendTransactionCreated($result['transaction']);

        return redirect()->route('transactions.show', $result['transaction']->id);
    }

    /**
     * Penjual konfirmasi pesanan
     */
    public function confirm(Request $request, Transaction $transaction)
    {
        // Hanya penjual yang bisa konfirmasi
        if ($transaction->seller_id !== $request->user()->id) {
            return back()->with('error', 'Anda tidak memiliki akses.');
        }

        if ($transaction->status !== TransactionStatus::PENDING) {
            return back()->with('error', 'Transaksi tidak dalam status menunggu.');
        }

        $transaction->update(['status' => TransactionStatus::CONFIRMED]);

        $qtyStr = $transaction->quantity ? "{$transaction->quantity} {$transaction->product->unit} " : "";

        // Notifikasi informatif ke pembeli
        Notification::create([
            'user_id' => $transaction->buyer_id,
            'title' => 'Pesanan Dikonfirmasi Penjual!',
            'message' => "Penjual telah mengkonfirmasi pesanan {$qtyStr}\"{$transaction->product->title}\". Silakan hubungi penjual untuk pengambilan produk.",
            'type' => NotificationType::TRANSACTION,
            'related_id' => $transaction->id,
            'related_type' => Transaction::class,
        ]);

        $this->emailService->sendTransactionConfirmed($transaction);

        return back()->with('success', 'Pesanan dikonfirmasi.');
    }

    /**
     * Pembeli konfirmasi terima barang
     */
    public function complete(Request $request, Transaction $transaction)
    {
        // Hanya pembeli yang bisa complete
        if ($transaction->buyer_id !== $request->user()->id) {
            return back()->with('error', 'Anda tidak memiliki akses.');
        }

        if ($transaction->status !== TransactionStatus::CONFIRMED) {
            return back()->with('error', 'Transaksi belum dikonfirmasi penjual.');
        }

        // Wajib ada foto bukti penerimaan produk (sudah diunggah sebelumnya atau dilampirkan sekarang)
        if (!$transaction->proof_photo && !$request->hasFile('proof_photo')) {
            return back()->with('error', 'Harap unggah foto bukti penerimaan produk sebelum menyelesaikan transaksi.');
        }

        if ($request->hasFile('proof_photo')) {
            $request->validate([
                'proof_photo' => 'required|image|mimes:jpeg,png,jpg,webp|max:4096',
            ]);
            $path = $this->imageService->storeOptimized($request->file('proof_photo'), 'proofs');
            $transaction->proof_photo = $path;
        }

        $transaction->status = TransactionStatus::COMPLETED;
        $transaction->completed_at = now();
        $transaction->save();

        // Update stok produk
        // Gunakan transaction->quantity langsung — quantity sudah disimpan di kolom dedicated,
        // tidak perlu fallback regex dari kolom notes.
        $product = $transaction->product;
        $boughtQty = max(1, (int) ($transaction->quantity ?? 1));

        $currentQty = max(0, (int) ($product->quantity ?? 1));
        if ($boughtQty >= $currentQty) {
            $newProductStatus = match ($transaction->type) {
                TransactionType::DONATION => ProductStatus::DONATED,
                TransactionType::BARTER   => ProductStatus::BARTERED,
                default                   => ProductStatus::SOLD,
            };
            $product->update([
                'quantity' => 0,
                'status' => $newProductStatus,
            ]);

            BarterOffer::where('product_id', $transaction->product_id)
                ->where('status', BarterOfferStatus::PENDING)
                ->update(['status' => BarterOfferStatus::REJECTED]);
        } else {
            $newQty = $currentQty - $boughtQty;
            $newWeight = ($product->weight_grams > 0)
                ? max(0, (int) round(($product->weight_grams / $currentQty) * $newQty))
                : 0;
            $product->update([
                'quantity' => $newQty,
                'weight_grams' => $newWeight,
            ]);

            // Tolak barter offer yang meminta melebihi stok yang tersisa
            BarterOffer::where('product_id', $transaction->product_id)
                ->where('status', BarterOfferStatus::PENDING)
                ->where('quantity', '>', $newQty)
                ->update(['status' => BarterOfferStatus::REJECTED]);
        }

        // === REPOIN SYSTEM ===
        $points = PointHistory::calculatePoints($product);

        // Penjual/pendonor dapat poin
        $condStr = $product->condition instanceof \BackedEnum ? $product->condition->value : (string) $product->condition;
        PointHistory::awardPoints(
            $transaction->seller,
            $points,
            "Produk \"{$product->title}\" tersalurkan ({$product->weight_grams}g, {$condStr})",
            match ($transaction->type) {
                TransactionType::SALE     => 'earned_sell',
                TransactionType::BARTER   => 'earned_barter',
                TransactionType::DONATION => 'earned_donate',
                default                   => 'earned_sell',
            },
            $transaction
        );

        $remainMsg = $currentQty > $boughtQty
            ? " Sisa stok produk di marketplace: " . ($currentQty - $boughtQty) . " {$product->unit}."
            : " Seluruh stok telah berhasil disalurkan.";

        // Ambil saldo poin seller setelah award tanpa fire query extra via fresh()
        // awardPoints sudah update kolom points di DB; refresh model lokal saja.
        $sellerCurrentPoints = $transaction->seller->refresh()->points;

        // Notifikasi poin
        Notification::create([
            'user_id' => $transaction->seller_id,
            'title' => "Dapat {$points} RePoin!",
            'message' => "Anda mendapat {$points} RePoin dari \"{$product->title}\". Saldo: {$sellerCurrentPoints} poin.",
            'type' => NotificationType::TRANSACTION,
            'related_id' => $transaction->id,
            'related_type' => Transaction::class,
        ]);

        // Notifikasi ke penjual
        Notification::create([
            'user_id' => $transaction->seller_id,
            'title' => 'Transaksi Selesai!',
            'message' => "Pembeli telah menerima {$boughtQty} {$product->unit} \"{$transaction->product->title}\".{$remainMsg}",
            'type' => NotificationType::TRANSACTION,
            'related_id' => $transaction->id,
            'related_type' => Transaction::class,
        ]);

        $this->emailService->sendTransactionCompleted($transaction);

        return back()->with('success', 'Transaksi selesai!');
    }

    /**
     * Pembeli melaporkan produk basi/rusak (Dispute)
     */
    public function dispute(Request $request, Transaction $transaction)
    {
        // Hanya pembeli yang bisa dispute
        if ($transaction->buyer_id !== $request->user()->id) {
            return back()->with('error', 'Anda tidak memiliki akses.');
        }

        if ($transaction->status !== TransactionStatus::CONFIRMED) {
            return back()->with('error', 'Transaksi belum dikonfirmasi penjual atau sudah selesai.');
        }

        $product = $transaction->product;
        $desaName = $product->desa ?? 'Replate';
        $ticketCode = "DROP-TX{$transaction->id}";
        $dropAddress = "Pos Drop-Off BUMDes Desa {$desaName}, Jl. Desa No. 1";

        $transaction->update([
            'status' => TransactionStatus::DISPUTE_SPOILED,
            'notes' => "Dispute Makanan Basi. Tiket Drop-Off: {$ticketCode} | Lokasi: {$dropAddress}",
        ]);

        $product->update([
            'status' => ProductStatus::DIALIHKAN_KE_MITRA,
            'pickup_type' => 'drop_point',
            'pickup_address' => $dropAddress,
            'pickup_notes' => "Tiket: {$ticketCode}. Wajib kemasan tertutup rapat. Serahkan ke Petugas Pos BUMDes.",
        ]);

        // Auto-route ke partner berdasarkan kondisi produk & sisa kuota harian
        $conditionVal = $product->condition instanceof \BackedEnum ? $product->condition->value : (string) $product->condition;
        $partnerType = match ($conditionVal) {
            'layak_konsumsi' => ['umkm', 'kompos'],
            'layak_olah' => ['umkm', 'kompos'],
            'layak_pakan_kompos' => ['peternak', 'kompos', 'maggot'],
            default => ['kompos'],
        };

        $weightKg = ($product->weight_grams > 0) ? round($product->weight_grams / 1000) : $product->quantity;

        $partner = PartnerProfile::where('is_active', true)
            ->whereIn('partner_type', $partnerType)
            ->whereRaw('today_received_kg + ? <= daily_capacity_kg', [$weightKg])
            ->first();

        if (!$partner) {
            $partner = PartnerProfile::where('is_active', true)
                ->whereIn('partner_type', $partnerType)
                ->first();
        }

        if ($partner) {
            $partner->increment('today_received_kg', $weightKg);

            Transaction::create([
                'product_id' => $product->id,
                'buyer_id' => $partner->user_id,
                'seller_id' => $product->user_id,
                'type' => TransactionType::PARTNER_TRANSFER,
                'status' => TransactionStatus::PENDING,
                'partner_id' => $partner->user_id,
                'notes' => "Tiket: {$ticketCode} | Pengambilan di {$dropAddress} (Bulk Pickup)",
            ]);

            Notification::create([
                'user_id' => $partner->user_id,
                'title' => "Produk Dispute Masuk ke Pos Drop-Off ({$weightKg}kg)",
                'message' => "\"{$product->title}\" ({$weightKg}kg) dialihkan ke Pos Drop-Off BUMDes (Tiket: {$ticketCode}). Silakan ambil di Pos Drop-Off saat jadwal pengangkutan.",
                'type' => NotificationType::PARTNER_TRANSFER,
                'related_id' => $product->id,
                'related_type' => Product::class,
            ]);
        }

        // Buat Report otomatis
        Report::create([
            'reporter_id' => $request->user()->id,
            'product_id' => $transaction->product_id,
            'reason' => ReportReason::DISPUTE_SPOILED,
            'status' => ReportStatus::PENDING,
            'description' => "Dispute makanan basi. Tiket Drop-Off: {$ticketCode} ke Pos BUMDes.",
        ]);

        // Notifikasi ke penjual
        Notification::create([
            'user_id' => $transaction->seller_id,
            'title' => 'Transaksi Di-Dispute (Alih ke Pos BUMDes)',
            'message' => "Pembeli melaporkan bahwa \"{$transaction->product->title}\" basi/rusak. Silakan antarkan sisa makanan dalam kemasan tertutup ke Pos Drop-Off BUMDes dengan Tiket: {$ticketCode}.",
            'type' => NotificationType::TRANSACTION,
            'related_id' => $transaction->id,
            'related_type' => Transaction::class,
        ]);

        return back()->with('success', "Keluhan berhasil dilaporkan. Tiket Drop-Off: {$ticketCode}. Produk dialihkan ke Pos Drop-Off BUMDes untuk diolah mitra.");
    }

    /**
     * Batalkan transaksi
     */
    public function cancel(Request $request, Transaction $transaction)
    {
        // Pembeli atau penjual bisa batalkan
        if (!in_array($request->user()->id, [$transaction->buyer_id, $transaction->seller_id]) && !$request->user()->isAdmin()) {
            return back()->with('error', 'Anda tidak memiliki akses.');
        }

        if (in_array($transaction->status, [TransactionStatus::COMPLETED, TransactionStatus::CANCELLED])) {
            return back()->with('error', 'Transaksi tidak bisa dibatalkan.');
        }

        $reason = $request->input('reason', 'Dibatalkan oleh pihak transaksi.');

        $transaction->update([
            'status' => TransactionStatus::CANCELLED,
            'notes' => ($transaction->notes ? $transaction->notes . ' | ' : '') . "Dibatalkan: {$reason}",
        ]);

        // Notifikasi ke pihak lain
        $notifyUserId = $request->user()->id === $transaction->buyer_id
            ? $transaction->seller_id
            : $transaction->buyer_id;

        Notification::create([
            'user_id' => $notifyUserId,
            'title' => 'Transaksi dibatalkan',
            'message' => "Transaksi untuk \"{$transaction->product->title}\" telah dibatalkan. Alasan: {$reason}",
            'type' => NotificationType::TRANSACTION,
            'related_id' => $transaction->id,
            'related_type' => Transaction::class,
        ]);

        $this->emailService->sendTransactionCancelled($transaction, $reason);

        return back()->with('success', 'Transaksi dibatalkan.');
    }

    /**
     * Partner konfirmasi pengambilan
     */
    public function partnerConfirm(Request $request, Transaction $transaction)
    {
        $user = $request->user();

        if ($transaction->partner_id !== $user->id) {
            return back()->with('error', 'Anda tidak memiliki akses.');
        }

        if ($transaction->status !== TransactionStatus::PENDING) {
            return back()->with('error', 'Transaksi sudah diproses.');
        }

        $transaction->update(['status' => TransactionStatus::COMPLETED]);
        $transaction->product->update(['status' => ProductStatus::TRANSFERRED]);

        // === REPOIN untuk penjual asli ===
        $product = $transaction->product;
        $points = PointHistory::calculatePoints($product);

        PointHistory::awardPoints(
            User::find($transaction->seller_id),
            $points,
            "Produk \"{$product->title}\" diterima oleh mitra pengolah",
            'earned_partner',
            $transaction
        );

        Notification::create([
            'user_id' => $transaction->seller_id,
            'title' => 'Produk diambil oleh partner',
            'message' => "Partner telah mengambil \"{$transaction->product->title}\".",
            'type' => NotificationType::PARTNER_TRANSFER,
            'related_id' => $transaction->id,
            'related_type' => Transaction::class,
        ]);

        return back()->with('success', 'Pengambilan dikonfirmasi.');
    }

    /**
     * Detail transaksi
     */
    public function show(Request $request, Transaction $transaction)
    {
        $user = $request->user();

        // Hanya pembeli, penjual, atau admin yang bisa lihat
        if (!in_array($user->id, [$transaction->buyer_id, $transaction->seller_id]) && !$user->isAdmin()) {
            return redirect()->route('dashboard')->with('error', 'Anda tidak memiliki akses.');
        }

        $transaction->load(['product', 'buyer', 'seller', 'reviews.reviewer']);

        $hasReviewed = Review::where('transaction_id', $transaction->id)
            ->where('reviewer_id', $user->id)
            ->exists();

        return Inertia::render('Transaction/Show', [
            'transaction' => $transaction,
            'isBuyer' => $user->id === $transaction->buyer_id,
            'isSeller' => $user->id === $transaction->seller_id,
            'hasReviewed' => $hasReviewed,
        ]);
    }

    /**
     * Riwayat transaksi user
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

        $period = $request->input('period', 'all');
        if (!in_array($period, ['all', 'week', 'month', 'year'])) {
            $period = 'all';
        }

        $query = Transaction::with(['product', 'buyer', 'seller'])
            ->where(function ($q) use ($user) {
                $q->where('buyer_id', $user->id)
                  ->orWhere('seller_id', $user->id);
            });

        if ($period === 'week') {
            $query->whereBetween('transactions.created_at', [now()->startOfWeek(), now()->endOfWeek()]);
        } elseif ($period === 'month') {
            $query->whereBetween('transactions.created_at', [now()->startOfMonth(), now()->endOfMonth()]);
        } elseif ($period === 'year') {
            $query->whereBetween('transactions.created_at', [now()->startOfYear(), now()->endOfYear()]);
        }

        $transactions = $query->orderBy('transactions.created_at', 'desc')->get();

        $allQuery = Transaction::where(function ($q) use ($user) {
            $q->where('transactions.buyer_id', $user->id)
              ->orWhere('transactions.seller_id', $user->id);
        });

        $periodCounts = [
            'all' => (clone $allQuery)->count(),
            'week' => (clone $allQuery)->whereBetween('transactions.created_at', [now()->startOfWeek(), now()->endOfWeek()])->count(),
            'month' => (clone $allQuery)->whereBetween('transactions.created_at', [now()->startOfMonth(), now()->endOfMonth()])->count(),
            'year' => (clone $allQuery)->whereBetween('transactions.created_at', [now()->startOfYear(), now()->endOfYear()])->count(),
        ];

        return Inertia::render('Transaction/Index', [
            'transactions' => $transactions,
            'currentPeriod' => $period,
            'periodCounts' => $periodCounts,
        ]);
    }

    /**
     * Klaim donasi dengan kuantitas yang bisa dipilih
     */
    public function claimDonation(Request $request, Product $product)
    {
        $user = $request->user();

        if ($user->isAdmin() || $user->isPartner()) {
            return back()->with('error', 'Akun admin atau mitra tidak dapat mengklaim donasi.');
        }

        // Tidak bisa klaim donasi sendiri
        if ($product->user_id === $user->id) {
            return back()->with('error', 'Tidak bisa mengklaim donasi produk sendiri.');
        }

        $requestQty = (int) $request->input('quantity', 1);
        if ($requestQty <= 0) {
            return back()->with('error', 'Jumlah donasi yang diambil minimal 1 ' . ($product->unit ?? 'satuan') . '.');
        }

        // Validasi stok + buat transaksi dalam satu lock agar atomic
        $result = DB::transaction(function () use ($product, $user, $requestQty) {
            // Lock baris produk untuk mencegah race condition klaim donasi bersamaan
            $lockedProduct = Product::lockForUpdate()->find($product->id);

            // Validasi mode dan status (di dalam lock agar konsisten)
            $isDonation = $lockedProduct->transaction_mode === TransactionMode::DONATE
                && in_array($lockedProduct->status, [ProductStatus::ACTIVE, ProductStatus::TIMEOUT_STAGE_1]);
            $isTimeoutDonation = $lockedProduct->status === ProductStatus::TIMEOUT_STAGE_2;

            if (!$isDonation && !$isTimeoutDonation) {
                return ['error' => 'Produk ini tidak tersedia untuk donasi.'];
            }

            // Hitung sisa stok di dalam lock agar atomic
            $reservedQty = (int) Transaction::where('product_id', $lockedProduct->id)
                ->whereIn('status', [TransactionStatus::PENDING, TransactionStatus::CONFIRMED])
                ->sum('quantity');

            $totalStock = (int) ($lockedProduct->quantity ?? 1);
            $availableQty = max(0, $totalStock - $reservedQty);

            if ($availableQty <= 0) {
                return ['error' => "Seluruh stok donasi \"{$lockedProduct->title}\" ({$totalStock} {$lockedProduct->unit}) sedang dalam proses klaim oleh pengguna lain."];
            }

            if ($requestQty > $availableQty) {
                return ['error' => "Jumlah yang diminta ({$requestQty} {$lockedProduct->unit}) melebihi sisa donasi yang tersedia ({$availableQty} {$lockedProduct->unit})."];
            }

            $remainingAfter = $availableQty - $requestQty;
            $remainingInfo = $remainingAfter > 0
                ? " Sisa donasi tersedia untuk warga lain: {$remainingAfter} {$lockedProduct->unit}."
                : " Seluruh stok donasi ({$totalStock} {$lockedProduct->unit}) kini telah habis diklaim.";

            $tx = Transaction::create([
                'product_id' => $lockedProduct->id,
                'buyer_id' => $user->id,
                'seller_id' => $lockedProduct->user_id,
                'type' => TransactionType::DONATION,
                'status' => TransactionStatus::PENDING,
                'quantity' => $requestQty,
            ]);

            // Notifikasi ke pendonor
            Notification::create([
                'user_id' => $lockedProduct->user_id,
                'title' => "Klaim Donasi Masuk ({$requestQty} {$lockedProduct->unit})",
                'message' => "{$user->name} ingin mengambil {$requestQty} {$lockedProduct->unit} donasi \"{$lockedProduct->title}\".{$remainingInfo}",
                'type' => NotificationType::TRANSACTION,
                'related_id' => $tx->id,
                'related_type' => Transaction::class,
            ]);

            // Notifikasi ke penerima donasi
            Notification::create([
                'user_id' => $user->id,
                'title' => 'Pengajuan Donasi Berhasil',
                'message' => "Permintaan klaim {$requestQty} {$lockedProduct->unit} donasi \"{$lockedProduct->title}\" telah dikirim ke pendonor. Menunggu konfirmasi pendonor.",
                'type' => NotificationType::TRANSACTION,
                'related_id' => $tx->id,
                'related_type' => Transaction::class,
            ]);

            return ['transaction' => $tx];
        });

        if (isset($result['error'])) {
            return back()->with('error', $result['error']);
        }

        $this->emailService->sendTransactionCreated($result['transaction']);

        return redirect()->route('transactions.show', $result['transaction']->id);
    }

    /**
     * Pendonor menyetujui klaim donasi
     */
    public function acceptDonation(Request $request, Transaction $transaction)
    {
        if ($transaction->seller_id !== $request->user()->id) {
            return back()->with('error', 'Anda tidak memiliki akses.');
        }

        if ($transaction->type !== TransactionType::DONATION) {
            return back()->with('error', 'Transaksi ini bukan transaksi donasi.');
        }

        if ($transaction->status !== TransactionStatus::PENDING) {
            return back()->with('error', 'Klaim donasi tidak dalam status menunggu konfirmasi.');
        }

        $transaction->update(['status' => TransactionStatus::CONFIRMED]);

        Notification::create([
            'user_id' => $transaction->buyer_id,
            'title' => 'Klaim Donasi Disetujui!',
            'message' => "Pendonor telah menyetujui klaim donasi \"{$transaction->product->title}\". Silakan ambil produk di lokasi.",
            'type' => NotificationType::TRANSACTION,
            'related_id' => $transaction->id,
            'related_type' => Transaction::class,
        ]);

        $this->emailService->sendTransactionConfirmed($transaction);

        return back()->with('success', 'Klaim donasi telah disetujui.');
    }

    /**
     * Pendonor menolak klaim donasi
     */
    public function rejectDonation(Request $request, Transaction $transaction)
    {
        if ($transaction->seller_id !== $request->user()->id) {
            return back()->with('error', 'Anda tidak memiliki akses.');
        }

        if ($transaction->type !== TransactionType::DONATION) {
            return back()->with('error', 'Transaksi ini bukan transaksi donasi.');
        }

        if ($transaction->status !== TransactionStatus::PENDING) {
            return back()->with('error', 'Klaim donasi tidak dalam status menunggu konfirmasi.');
        }

        $transaction->update(['status' => TransactionStatus::CANCELLED]);

        // Reset status produk agar bisa diklaim penerima lain
        $product = $transaction->product;
        $restoredStatus = ($product->timeout_at && $product->timeout_at <= now())
            ? ProductStatus::TIMEOUT_STAGE_2
            : ProductStatus::ACTIVE;
        $product->update(['status' => $restoredStatus]);

        Notification::create([
            'user_id' => $transaction->buyer_id,
            'title' => 'Klaim Donasi Ditolak',
            'message' => "Pendonor menolak klaim Anda untuk \"{$transaction->product->title}\". Produk telah kembali tayang.",
            'type' => NotificationType::TRANSACTION,
            'related_id' => $transaction->id,
            'related_type' => Transaction::class,
        ]);

        $this->emailService->sendTransactionCancelled($transaction, 'Pendonor menolak permohonan donasi.');

        return back()->with('success', 'Klaim donasi ditolak. Produk telah kembali tayang.');
    }

    /**
     * Unggah foto bukti transaksi
     */
    public function uploadProofPhoto(Request $request, Transaction $transaction)
    {
        $user = $request->user();

        if (!in_array($user->id, [$transaction->buyer_id, $transaction->seller_id]) && !$user->isAdmin()) {
            return back()->with('error', 'Anda tidak memiliki akses.');
        }

        $request->validate([
            'proof_photo' => 'required|image|mimes:jpeg,png,jpg,webp|max:4096',
        ]);

        $path = $this->imageService->storeOptimized($request->file('proof_photo'), 'proofs');
        $transaction->update(['proof_photo' => $path]);

        return back()->with('success', 'Foto bukti transaksi berhasil diunggah.');
    }
}