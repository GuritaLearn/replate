<?php

namespace App\Http\Controllers;

use App\Enums\BarterOfferStatus;
use App\Enums\NotificationType;
use App\Enums\PickupType;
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
use App\Services\TransactionService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class TransactionController extends Controller
{
    public const DAILY_DONATION_CLAIM_LIMIT = 2;

    public function __construct(
        protected ImageService $imageService,
        protected EmailNotificationService $emailService,
        protected TransactionService $transactionService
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

        // Produk harus masih aktif / timeout stage 1 dan belum melewati batas waktu
        $statusVal = $product->status instanceof \BackedEnum ? $product->status->value : (string) $product->status;
        if (!in_array($statusVal, [ProductStatus::ACTIVE->value, ProductStatus::TIMEOUT_STAGE_1->value])) {
            return back()->with('error', 'Produk sudah tidak tersedia.');
        }

        if ($product->isExpiredOnMarketplace()) {
            return back()->with('error', 'Batas waktu tayang produk telah habis.');
        }

        // Produk harus mode jual
        $modeVal = $product->transaction_mode instanceof \BackedEnum ? $product->transaction_mode->value : (string) $product->transaction_mode;
        if (!in_array($modeVal, [TransactionMode::SELL->value, TransactionMode::SELL_AND_BARTER->value])) {
            return back()->with('error', 'Produk ini tidak dijual.');
        }

        $requestQty = max(1, (int) $request->input('quantity', 1));

        try {
            $transaction = $this->transactionService->createPurchase($product, $user, $requestQty);
        } catch (\RuntimeException $e) {
            return back()->with('error', $e->getMessage());
        }

        return redirect()->route('transactions.show', $transaction->id);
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

        $proofPath = null;
        if ($request->hasFile('proof_photo')) {
            $request->validate([
                'proof_photo' => 'required|image|mimes:jpeg,png,jpg,webp|max:4096',
            ]);
            $proofPath = $this->imageService->storeOptimized($request->file('proof_photo'), 'proofs');
        }

        $this->transactionService->completeTransaction($transaction, $proofPath);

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

        $ticketCode = $this->transactionService->processDispute($transaction, $request->user());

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
     * Partner menolak penjemputan beserta alasan, lalu dialihkan ke mitra lain
     */
    public function partnerReject(Request $request, Transaction $transaction)
    {
        $validated = $request->validate([
            'reason' => ['required', 'string', 'min:5', 'max:500'],
        ], [
            'reason.required' => 'Alasan penolakan wajib diisi.',
            'reason.min' => 'Alasan penolakan minimal 5 karakter.',
            'reason.max' => 'Alasan penolakan maksimal 500 karakter.',
        ]);

        $result = $this->transactionService->rejectPartnerTransfer(
            transaction: $transaction,
            partnerUser: $request->user(),
            reason: $validated['reason']
        );

        return match ($result['status']) {
            'unauthorized' => back()->with('error', 'Anda tidak memiliki akses.'),
            'already_processed' => back()->with('error', 'Tugas penjemputan ini sudah diproses sebelumnya.'),
            'reassigned' => back()->with('success', "Penjemputan ditolak dan dialihkan ke mitra {$result['next_partner_name']}."),
            default => back()->with('warning', 'Penjemputan ditolak. Belum ada mitra lain dengan kuota tersedia; penjual dan admin telah diberitahu.'),
        };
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
            'isAdmin' => $user->isAdmin(),
            'hasReviewed' => $hasReviewed,
        ]);
    }

    /**
     * Penjual menandai barang sudah dititipkan di Pos Drop Point
     */
    public function markDroppedOff(Request $request, Transaction $transaction)
    {
        if ($transaction->seller_id !== $request->user()->id) {
            return back()->with('error', 'Anda tidak memiliki akses.');
        }

        try {
            $this->transactionService->markDroppedOff($transaction);
        } catch (\RuntimeException $e) {
            return back()->with('error', $e->getMessage());
        }

        return back()->with('success', 'Barang ditandai sudah berada di Pos Drop Point dan notifikasi dikirim ke pembeli.');
    }

    /**
     * Proses barang Drop Point yang tidak diambil pembeli hingga melewati batas waktu
     */
    public function dropPointExpired(Request $request, Transaction $transaction)
    {
        $user = $request->user();

        if ($transaction->seller_id !== $user->id && ! $user->isAdmin()) {
            return back()->with('error', 'Anda tidak memiliki akses.');
        }

        if ($transaction->status !== TransactionStatus::CONFIRMED) {
            return back()->with('error', 'Transaksi tidak dalam status dikonfirmasi.');
        }

        if ($transaction->dropped_off_at === null) {
            return back()->with('error', 'Barang belum ditandai berada di Pos Drop Point.');
        }

        if (! $user->isAdmin() && $transaction->pickup_deadline_at && $transaction->pickup_deadline_at->gt(now())) {
            return back()->with('error', 'Batas waktu pengambilan pembeli di Pos Drop Point belum berakhir.');
        }

        $outcome = $this->transactionService->handleUncollectedDropPoint($transaction);

        $message = match ($outcome) {
            'relisted' => 'Transaksi dibatalkan dan stok dikembalikan ke marketplace agar bisa diambil warga lain.',
            'transferred_to_partner' => 'Transaksi dibatalkan dan barang dialihkan ke mitra pengolah karena batas konsumsi telah habis.',
            'no_partner_capacity' => 'Transaksi dibatalkan dan produk dibuka sebagai donasi di Pos Drop Point karena kuota mitra hari ini penuh.',
            default => 'Transaksi sudah diproses sebelumnya.',
        };

        return back()->with('success', $message);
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

        $modeValue = $product->transaction_mode instanceof \BackedEnum ? $product->transaction_mode->value : (string) $product->transaction_mode;
        $statusValue = $product->status instanceof \BackedEnum ? $product->status->value : (string) $product->status;

        // Produk harus mode donasi atau sudah masuk jalur donasi (timeout stage 2)
        $isDonation = in_array($modeValue, ['donate', TransactionMode::DONATE->value]) && in_array($statusValue, ['active', 'timeout_stage_1', ProductStatus::ACTIVE->value, ProductStatus::TIMEOUT_STAGE_1->value]);
        $isTimeoutDonation = in_array($statusValue, ['timeout_stage_2', ProductStatus::TIMEOUT_STAGE_2->value]);

        if (!$isDonation && !$isTimeoutDonation) {
            return back()->with('error', 'Produk ini tidak tersedia untuk donasi.');
        }

        if ($product->isExpiredOnMarketplace()) {
            return back()->with('error', 'Batas waktu klaim donasi produk telah habis.');
        }

        $requestQty = (int) $request->input('quantity', 1);
        if ($requestQty <= 0) {
            return back()->with('error', 'Jumlah donasi yang diambil minimal 1 ' . ($product->unit ?? 'satuan') . '.');
        }

        $todayClaimsCount = Transaction::where('buyer_id', $user->id)
            ->where('type', TransactionType::DONATION)
            ->where('status', '!=', TransactionStatus::CANCELLED)
            ->whereDate('created_at', today())
            ->count();

        if ($todayClaimsCount >= self::DAILY_DONATION_CLAIM_LIMIT) {
            return back()->with('error', 'Batas klaim donasi harian tercapai (maksimal ' . self::DAILY_DONATION_CLAIM_LIMIT . ' klaim per hari) agar pembagian pangan tetap merata.');
        }

        try {
            $transaction = $this->transactionService->claimDonation($product, $user, $requestQty);
        } catch (\RuntimeException $e) {
            return back()->with('error', $e->getMessage());
        }

        return redirect()->route('transactions.show', $transaction->id);
    }

    /**
     * Pendonor menyetujui klaim donasi
     */
    public function acceptDonation(Request $request, Transaction $transaction)
    {
        if ($transaction->seller_id !== $request->user()->id) {
            return back()->with('error', 'Anda tidak memiliki akses.');
        }

        if ($transaction->type !== TransactionType::DONATION && $transaction->type !== TransactionType::DONATION->value) {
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

        if ($transaction->type !== TransactionType::DONATION && $transaction->type !== TransactionType::DONATION->value) {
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