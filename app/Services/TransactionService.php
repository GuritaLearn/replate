<?php

namespace App\Services;

use App\Enums\BarterOfferStatus;
use App\Enums\NotificationType;
use App\Enums\PickupType;
use App\Enums\ProductStatus;
use App\Enums\ReportReason;
use App\Enums\ReportStatus;
use App\Enums\TransactionStatus;
use App\Enums\TransactionType;
use App\Enums\UserRole;
use App\Models\BarterOffer;
use App\Models\Notification;
use App\Models\PartnerProfile;
use App\Models\PointHistory;
use App\Models\Product;
use App\Models\Report;
use App\Models\Transaction;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class TransactionService
{
    public function __construct(
        protected EmailNotificationService $emailService
    ) {}

    /**
     * Membuat transaksi pembelian dengan atomic locking pada stok produk
     */
    public function createPurchase(Product $product, User $buyer, int $requestQty = 1): Transaction
    {
        $transaction = DB::transaction(function () use ($product, $buyer, $requestQty) {
            // Lock row produk untuk mencegah race condition concurrent buyers
            $lockedProduct = Product::where('id', $product->id)->lockForUpdate()->firstOrFail();

            // Hitung sisa stok yang tersedia (dikurangi transaksi pending/confirmed) dengan lock
            $reservedQty = (int) Transaction::where('product_id', $lockedProduct->id)
                ->whereIn('status', [TransactionStatus::PENDING, TransactionStatus::CONFIRMED])
                ->lockForUpdate()
                ->sum('quantity');

            $totalStock = (int) ($lockedProduct->quantity ?? 1);
            $availableQty = max(0, $totalStock - $reservedQty);

            if ($availableQty <= 0) {
                throw new \RuntimeException("Seluruh stok produk \"{$lockedProduct->title}\" ({$totalStock} {$lockedProduct->unit}) sedang dalam proses transaksi oleh pembeli lain.");
            }

            if ($requestQty > $availableQty) {
                throw new \RuntimeException("Jumlah yang diminta ({$requestQty} {$lockedProduct->unit}) melebihi sisa stok yang tersedia ({$availableQty} {$lockedProduct->unit}).");
            }

            $unitPrice = (int) ($lockedProduct->discounted_price ?? $lockedProduct->price ?? 0);
            $totalPrice = (int) round($unitPrice * $requestQty);

            $tx = Transaction::create([
                'product_id' => $lockedProduct->id,
                'buyer_id' => $buyer->id,
                'seller_id' => $lockedProduct->user_id,
                'type' => TransactionType::SALE,
                'status' => TransactionStatus::PENDING,
                'price' => $totalPrice,
                'quantity' => $requestQty,
                'notes' => "Jumlah: {$requestQty} {$lockedProduct->unit}",
            ]);

            $remainingAfter = $availableQty - $requestQty;
            $remainingInfo = $remainingAfter > 0
                ? " Sisa stok tersedia untuk pembeli lain: {$remainingAfter} {$lockedProduct->unit}."
                : " Seluruh stok ({$totalStock} {$lockedProduct->unit}) kini telah dipesan.";

            Notification::create([
                'user_id' => $lockedProduct->user_id,
                'title' => "Pesanan Masuk ({$requestQty} {$lockedProduct->unit})",
                'message' => "{$buyer->name} memesan {$requestQty} {$lockedProduct->unit} \"{$lockedProduct->title}\" seharga Rp " . number_format($totalPrice, 0, ',', '.') . ".{$remainingInfo}",
                'type' => NotificationType::TRANSACTION,
                'related_id' => $tx->id,
                'related_type' => Transaction::class,
            ]);

            Notification::create([
                'user_id' => $buyer->id,
                'title' => 'Pesanan Berhasil Diajukan',
                'message' => "Pesanan Anda untuk {$requestQty} {$lockedProduct->unit} \"{$lockedProduct->title}\" (Rp " . number_format($totalPrice, 0, ',', '.') . ") telah dikirim ke penjual. Menunggu konfirmasi penjual.",
                'type' => NotificationType::TRANSACTION,
                'related_id' => $tx->id,
                'related_type' => Transaction::class,
            ]);

            return $tx;
        });

        $this->emailService->sendTransactionCreated($transaction);

        return $transaction;
    }

    /**
     * Mengajukan klaim donasi dengan atomic locking pada kuantitas produk
     */
    public function claimDonation(Product $product, User $claimant, int $requestQty = 1): Transaction
    {
        $transaction = DB::transaction(function () use ($product, $claimant, $requestQty) {
            $lockedProduct = Product::where('id', $product->id)->lockForUpdate()->firstOrFail();

            $reservedQty = (int) Transaction::where('product_id', $lockedProduct->id)
                ->whereIn('status', [TransactionStatus::PENDING, TransactionStatus::CONFIRMED])
                ->lockForUpdate()
                ->sum('quantity');

            $totalStock = (int) ($lockedProduct->quantity ?? 1);
            $availableQty = max(0, $totalStock - $reservedQty);

            if ($availableQty <= 0) {
                throw new \RuntimeException("Seluruh stok donasi \"{$lockedProduct->title}\" ({$totalStock} {$lockedProduct->unit}) sedang dalam proses klaim oleh pengguna lain.");
            }

            if ($requestQty > $availableQty) {
                throw new \RuntimeException("Jumlah yang diminta ({$requestQty} {$lockedProduct->unit}) melebihi sisa donasi yang tersedia ({$availableQty} {$lockedProduct->unit}).");
            }

            $tx = Transaction::create([
                'product_id' => $lockedProduct->id,
                'buyer_id' => $claimant->id,
                'seller_id' => $lockedProduct->user_id,
                'type' => TransactionType::DONATION,
                'status' => TransactionStatus::PENDING,
                'quantity' => $requestQty,
                'notes' => "Klaim donasi: {$requestQty} {$lockedProduct->unit}",
            ]);

            $remainingAfter = $availableQty - $requestQty;
            $remainingInfo = $remainingAfter > 0
                ? " Sisa donasi tersedia untuk warga lain: {$remainingAfter} {$lockedProduct->unit}."
                : " Seluruh stok donasi ({$totalStock} {$lockedProduct->unit}) kini telah habis diklaim.";

            Notification::create([
                'user_id' => $lockedProduct->user_id,
                'title' => "Klaim Donasi Masuk ({$requestQty} {$lockedProduct->unit})",
                'message' => "{$claimant->name} ingin mengambil {$requestQty} {$lockedProduct->unit} donasi \"{$lockedProduct->title}\".{$remainingInfo}",
                'type' => NotificationType::TRANSACTION,
                'related_id' => $tx->id,
                'related_type' => Transaction::class,
            ]);

            Notification::create([
                'user_id' => $claimant->id,
                'title' => 'Pengajuan Donasi Berhasil',
                'message' => "Permintaan klaim {$requestQty} {$lockedProduct->unit} donasi \"{$lockedProduct->title}\" telah dikirim ke pendonor. Menunggu konfirmasi pendonor.",
                'type' => NotificationType::TRANSACTION,
                'related_id' => $tx->id,
                'related_type' => Transaction::class,
            ]);

            return $tx;
        });

        $this->emailService->sendTransactionCreated($transaction);

        return $transaction;
    }

    /**
     * Selesaikan transaksi: update stok, berikan RePoin, kirim notifikasi & email
     */
    public function completeTransaction(Transaction $transaction, ?string $proofPhotoPath = null): void
    {
        DB::transaction(function () use ($transaction, $proofPhotoPath) {
            $lockedTx = Transaction::where('id', $transaction->id)->lockForUpdate()->firstOrFail();

            if ($proofPhotoPath) {
                $lockedTx->proof_photo = $proofPhotoPath;
            }

            $lockedTx->status = TransactionStatus::COMPLETED;
            $lockedTx->completed_at = now();

            // Update stok produk
            $product = Product::where('id', $lockedTx->product_id)->lockForUpdate()->firstOrFail();
            $boughtQty = max(1, (int) ($lockedTx->quantity ?? 1));
            $currentQty = max(0, (int) ($product->quantity ?? 1));
            $lockedTx->weight_grams = $product->weightForQuantity($boughtQty);
            $lockedTx->save();

            if ($boughtQty >= $currentQty) {
                $newProductStatus = match ($lockedTx->type) {
                    TransactionType::DONATION, TransactionType::DONATION->value => ProductStatus::DONATED,
                    TransactionType::BARTER, TransactionType::BARTER->value => ProductStatus::BARTERED,
                    default => ProductStatus::SOLD,
                };
                $product->update([
                    'quantity' => 0,
                    'status' => $newProductStatus,
                ]);

                BarterOffer::where('product_id', $product->id)
                    ->where('status', BarterOfferStatus::PENDING)
                    ->update(['status' => BarterOfferStatus::REJECTED]);
            } else {
                $newQty = $currentQty - $boughtQty;
                $newWeight = max(0, (int) $product->weight_grams - $lockedTx->weight_grams);
                $product->update([
                    'quantity' => $newQty,
                    'weight_grams' => $newWeight,
                ]);

                BarterOffer::where('product_id', $product->id)
                    ->where('status', BarterOfferStatus::PENDING)
                    ->where('quantity', '>', $newQty)
                    ->update(['status' => BarterOfferStatus::REJECTED]);
            }

            // === REPOIN SYSTEM ===
            $points = PointHistory::calculatePoints($product);
            $condStr = $product->condition instanceof \BackedEnum ? $product->condition->value : (string) $product->condition;

            $pointRecord = PointHistory::awardPoints(
                $lockedTx->seller,
                $points,
                "Produk \"{$product->title}\" tersalurkan ({$product->weight_grams}g, {$condStr})",
                match ($lockedTx->type) {
                    TransactionType::SALE, TransactionType::SALE->value => 'earned_sell',
                    TransactionType::BARTER, TransactionType::BARTER->value => 'earned_barter',
                    TransactionType::DONATION, TransactionType::DONATION->value => 'earned_donate',
                    default => 'earned_sell',
                },
                $lockedTx
            );

            $remainMsg = $currentQty > $boughtQty
                ? " Sisa stok produk di marketplace: " . ($currentQty - $boughtQty) . " {$product->unit}."
                : " Seluruh stok telah berhasil disalurkan.";

            Notification::create([
                'user_id' => $lockedTx->seller_id,
                'title' => "Dapat {$points} RePoin!",
                'message' => "Anda mendapat {$points} RePoin dari \"{$product->title}\". Saldo: {$pointRecord->balance_after} poin.",
                'type' => NotificationType::TRANSACTION,
                'related_id' => $lockedTx->id,
                'related_type' => Transaction::class,
            ]);

            Notification::create([
                'user_id' => $lockedTx->seller_id,
                'title' => 'Transaksi Selesai!',
                'message' => "Pembeli telah menerima {$boughtQty} {$product->unit} \"{$product->title}\".{$remainMsg}",
                'type' => NotificationType::TRANSACTION,
                'related_id' => $lockedTx->id,
                'related_type' => Transaction::class,
            ]);
        });

        $this->emailService->sendTransactionCompleted($transaction);
    }

    /**
     * Tandai barang sudah dititipkan di Pos Drop Point dan tetapkan batas ambil pembeli
     */
    public function markDroppedOff(Transaction $transaction): Transaction
    {
        return DB::transaction(function () use ($transaction) {
            $lockedTx = Transaction::whereKey($transaction->id)->lockForUpdate()->firstOrFail();

            if ($lockedTx->status !== TransactionStatus::CONFIRMED) {
                throw new \RuntimeException('Transaksi harus berstatus dikonfirmasi sebelum dititipkan ke Drop Point.');
            }

            $product = Product::whereKey($lockedTx->product_id)->lockForUpdate()->firstOrFail();

            if ($product->pickup_type !== PickupType::DROP_POINT && $product->pickup_type !== PickupType::DROP_POINT->value) {
                throw new \RuntimeException('Produk ini tidak menggunakan metode pengambilan Drop Point.');
            }

            if ($lockedTx->dropped_off_at !== null) {
                throw new \RuntimeException('Barang sudah ditandai berada di Pos Drop Point.');
            }

            $deadline = $this->calculateDropPointDeadline($product);

            $lockedTx->update([
                'dropped_off_at' => now(),
                'pickup_deadline_at' => $deadline,
            ]);

            $location = $product->pickup_address ?: ('Pos Drop-Off BUMDes Desa ' . ($product->desa ?: 'setempat'));
            $deadlineLabel = $deadline->timezone('Asia/Jakarta')->format('d M Y, H:i') . ' WIB';

            Notification::create([
                'user_id' => $lockedTx->buyer_id,
                'title' => 'Barang Sudah di Pos Drop Point',
                'message' => "\"{$product->title}\" sudah dititipkan di {$location}. Harap ambil sebelum {$deadlineLabel}.",
                'type' => NotificationType::TRANSACTION,
                'related_id' => $lockedTx->id,
                'related_type' => Transaction::class,
            ]);

            return $lockedTx->fresh();
        });
    }

    /**
     * Tangani barang Drop Point yang tidak diambil pembeli hingga melewati batas waktu:
     * - Jika produk masih layak (belum melewati timeout_at): batalkan transaksi agar stok kembali tersedia di marketplace
     * - Jika produk sudah melewati timeout_at: batalkan transaksi dan alihkan ke mitra pengolah
     */
    public function handleUncollectedDropPoint(
        Transaction $transaction,
        string $reason = 'Tidak diambil pembeli di Pos Drop Point melewati batas waktu.'
    ): string {
        return DB::transaction(function () use ($transaction, $reason) {
            $lockedTx = Transaction::whereKey($transaction->id)->lockForUpdate()->first();

            if (! $lockedTx || $lockedTx->status !== TransactionStatus::CONFIRMED) {
                return 'skipped';
            }

            $product = Product::whereKey($lockedTx->product_id)->lockForUpdate()->firstOrFail();
            $uncollectedQty = max(1, (int) ($lockedTx->quantity ?? 1));

            $lockedTx->update([
                'status' => TransactionStatus::CANCELLED,
                'notes' => ($lockedTx->notes ? $lockedTx->notes . ' | ' : '') . $reason,
            ]);

            Notification::create([
                'user_id' => $lockedTx->buyer_id,
                'title' => 'Batas Ambil Drop Point Habis',
                'message' => "Pesanan \"{$product->title}\" dibatalkan karena tidak diambil di Pos Drop Point hingga batas waktu.",
                'type' => NotificationType::TRANSACTION,
                'related_id' => $lockedTx->id,
                'related_type' => Transaction::class,
            ]);

            $alreadyRoutedStatus = in_array($product->status, [
                ProductStatus::DIALIHKAN_KE_MITRA,
                ProductStatus::TIMEOUT_STAGE_3,
                ProductStatus::TRANSFERRED,
            ], true);

            $stillFresh = ! $alreadyRoutedStatus
                && ($product->timeout_at === null || $product->timeout_at->gt(now()));

            if ($stillFresh) {
                if (in_array($product->status, [ProductStatus::SOLD, ProductStatus::BARTERED, ProductStatus::DONATED], true)) {
                    $product->update(['status' => ProductStatus::ACTIVE]);
                }

                Notification::create([
                    'user_id' => $lockedTx->seller_id,
                    'title' => 'Barang Drop Point Kembali Tayang',
                    'message' => "Pembeli tidak mengambil \"{$product->title}\" di Pos Drop Point tepat waktu. Transaksi dibatalkan dan stok kembali tersedia di marketplace.",
                    'type' => NotificationType::TRANSACTION,
                    'related_id' => $lockedTx->id,
                    'related_type' => Transaction::class,
                ]);

                return 'relisted';
            }

            if ($product->allow_partner_transfer === false) {
                $hasOtherOpenTransactions = Transaction::where('product_id', $product->id)
                    ->where('type', '!=', TransactionType::PARTNER_TRANSFER)
                    ->whereIn('status', [TransactionStatus::PENDING, TransactionStatus::CONFIRMED])
                    ->exists();

                if (! $hasOtherOpenTransactions) {
                    $product->update(['status' => ProductStatus::EXPIRED]);
                }

                Notification::create([
                    'user_id' => $lockedTx->seller_id,
                    'title' => 'Barang Drop Point Tidak Diambil Pembeli',
                    'message' => "Pembeli tidak mengambil \"{$product->title}\" tepat waktu dan batas tayang telah habis. Listing ditutup otomatis sesuai pilihan Anda (tidak dialihkan ke mitra).",
                    'type' => NotificationType::TRANSACTION,
                    'related_id' => $lockedTx->id,
                    'related_type' => Transaction::class,
                ]);

                return 'expired_closed';
            }

            $dropAddress = $product->pickup_address ?: ('Pos Drop-Off BUMDes Desa ' . ($product->desa ?: 'Replate'));
            $product->update([
                'pickup_type' => PickupType::DROP_POINT,
                'pickup_address' => $dropAddress,
            ]);

            $assigned = $this->assignProductToPartner(
                product: $product,
                quantity: $uncollectedQty,
                txNotes: "Barang Drop Point tidak diambil pembeli | Lokasi: {$dropAddress}",
                notifTitle: 'Barang Drop Point Dialihkan ({weightKg}kg)',
                notifMessage: "\"{$product->title}\" ({$uncollectedQty} {$product->unit}) di Pos Drop Point tidak diambil pembeli dan melewati batas waktu. Silakan jemput di {$dropAddress}.",
                allowOverCapacityFallback: false
            );

            $hasOtherOpenTransactions = Transaction::where('product_id', $product->id)
                ->where('type', '!=', TransactionType::PARTNER_TRANSFER)
                ->whereIn('status', [TransactionStatus::PENDING, TransactionStatus::CONFIRMED])
                ->exists();

            if ($assigned) {
                if (! $hasOtherOpenTransactions) {
                    $product->update(['status' => ProductStatus::DIALIHKAN_KE_MITRA]);
                }

                Notification::create([
                    'user_id' => $lockedTx->seller_id,
                    'title' => 'Barang Drop Point Dialihkan ke Mitra',
                    'message' => "Pembeli tidak mengambil \"{$product->title}\" tepat waktu dan batas konsumsi telah habis. Barang dialihkan ke {$assigned->user->name}.",
                    'type' => NotificationType::PARTNER_TRANSFER,
                    'related_id' => $product->id,
                    'related_type' => Product::class,
                ]);

                return 'transferred_to_partner';
            }

            if (! $hasOtherOpenTransactions && $product->status !== ProductStatus::TIMEOUT_STAGE_2) {
                $product->update(['status' => ProductStatus::TIMEOUT_STAGE_2]);
            }

            Notification::create([
                'user_id' => $lockedTx->seller_id,
                'title' => 'Barang Drop Point Tidak Diambil Pembeli',
                'message' => "Pembeli tidak mengambil \"{$product->title}\" tepat waktu. Saat ini belum ada mitra dengan kuota tersedia, produk dibuka sebagai donasi di Pos Drop Point.",
                'type' => NotificationType::TRANSACTION,
                'related_id' => $lockedTx->id,
                'related_type' => Transaction::class,
            ]);

            return 'no_partner_capacity';
        });
    }

    /**
     * Hitung batas waktu pengambilan di Pos Drop Point (default 4 jam, mengikuti timeout_at jika lebih cepat, minimal 1 jam).
     */
    private function calculateDropPointDeadline(Product $product): Carbon
    {
        $defaultDeadline = now()->addHours(4);

        if ($product->timeout_at && $product->timeout_at->lt($defaultDeadline)) {
            $minimumWindow = now()->addHour();
            return $product->timeout_at->gt($minimumWindow) ? $product->timeout_at->copy() : $minimumWindow;
        }

        return $defaultDeadline;
    }

    /**
     * Alokasikan produk ke mitra pengolah aktif yang sesuai kondisi dan kuota harian.
     */
    public function assignProductToPartner(
        Product $product,
        int $quantity,
        string $txNotes,
        string $notifTitle,
        string $notifMessage,
        bool $allowOverCapacityFallback = false,
        array $excludePartnerUserIds = []
    ): ?PartnerProfile {
        $partnerTypes = $product->eligiblePartnerTypes();

        $allocatedGrams = $product->weightForQuantity(max(1, $quantity));
        $weightKg = $allocatedGrams > 0 ? (int) round($allocatedGrams / 1000) : max(1, $quantity);

        $partner = PartnerProfile::where('is_active', true)
            ->whereIn('partner_type', $partnerTypes)
            ->when(! empty($excludePartnerUserIds), fn ($query) => $query->whereNotIn('user_id', $excludePartnerUserIds))
            ->whereRaw('today_received_kg + ? <= daily_capacity_kg', [$weightKg])
            ->orderBy('id')
            ->lockForUpdate()
            ->first();

        if (! $partner && $allowOverCapacityFallback) {
            $partner = PartnerProfile::where('is_active', true)
                ->whereIn('partner_type', $partnerTypes)
                ->when(! empty($excludePartnerUserIds), fn ($query) => $query->whereNotIn('user_id', $excludePartnerUserIds))
                ->orderBy('id')
                ->lockForUpdate()
                ->first();
        }

        if (! $partner) {
            return null;
        }

        $partner->increment('today_received_kg', $weightKg);

        Transaction::create([
            'product_id' => $product->id,
            'buyer_id' => $partner->user_id,
            'seller_id' => $product->user_id,
            'type' => TransactionType::PARTNER_TRANSFER,
            'status' => TransactionStatus::PENDING,
            'partner_id' => $partner->user_id,
            'quantity' => max(1, $quantity),
            'weight_grams' => $allocatedGrams > 0 ? $allocatedGrams : null,
            'notes' => $txNotes,
        ]);

        Notification::create([
            'user_id' => $partner->user_id,
            'title' => str_replace('{weightKg}', (string) $weightKg, $notifTitle),
            'message' => $notifMessage,
            'type' => NotificationType::PARTNER_TRANSFER,
            'related_id' => $product->id,
            'related_type' => Product::class,
        ]);

        return $partner->loadMissing('user');
    }

    /**
     * Mitra menolak penugasan penjemputan beserta alasan, lalu sistem mengalihkan ke mitra lain.
     */
    public function rejectPartnerTransfer(Transaction $transaction, User $partnerUser, string $reason): array
    {
        return DB::transaction(function () use ($transaction, $partnerUser, $reason) {
            $lockedTx = Transaction::with(['product.user'])
                ->where('id', $transaction->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($lockedTx->partner_id !== $partnerUser->id) {
                return ['status' => 'unauthorized'];
            }

            if ($lockedTx->type !== TransactionType::PARTNER_TRANSFER || $lockedTx->status !== TransactionStatus::PENDING) {
                return ['status' => 'already_processed'];
            }

            $product = Product::where('id', $lockedTx->product_id)
                ->lockForUpdate()
                ->firstOrFail();

            $quantity = max(1, (int) ($lockedTx->quantity ?? $product->quantity ?? 1));
            $allocatedGrams = $lockedTx->weight_grams ?? $product->weightForQuantity($quantity);
            $weightKg = $allocatedGrams > 0 ? (int) round($allocatedGrams / 1000) : $quantity;

            $currentProfile = PartnerProfile::where('user_id', $partnerUser->id)
                ->lockForUpdate()
                ->first();

            if ($currentProfile && $weightKg > 0) {
                $currentProfile->update([
                    'today_received_kg' => max(0, $currentProfile->today_received_kg - $weightKg),
                ]);
            }

            $cleanReason = trim($reason);
            $existingNotes = trim((string) ($lockedTx->notes ?? ''));
            $updatedNotes = ($existingNotes !== '' ? $existingNotes . ' | ' : '')
                . "Ditolak mitra ({$partnerUser->name}): {$cleanReason}";

            $lockedTx->update([
                'status' => TransactionStatus::CANCELLED,
                'notes' => mb_substr($updatedNotes, 0, 1000),
            ]);

            $excludedPartnerUserIds = Transaction::where('product_id', $product->id)
                ->where('type', TransactionType::PARTNER_TRANSFER)
                ->where('status', TransactionStatus::CANCELLED)
                ->whereNotNull('partner_id')
                ->pluck('partner_id')
                ->push($partnerUser->id)
                ->unique()
                ->values()
                ->all();

            $reassignedPartner = $this->assignProductToPartner(
                product: $product,
                quantity: $quantity,
                txNotes: "Dialihkan ulang setelah ditolak {$partnerUser->name}. Alasan: {$cleanReason}",
                notifTitle: 'Pengalihan Ulang Produk ({weightKg}kg)',
                notifMessage: "\"{$product->title}\" ({$weightKg}kg) dialihkan kepada Anda setelah mitra sebelumnya tidak dapat mengambil. Mohon konfirmasi atau tolak jika berhalangan.",
                allowOverCapacityFallback: false,
                excludePartnerUserIds: $excludedPartnerUserIds,
            );

            if ($reassignedPartner) {
                Notification::create([
                    'user_id' => $product->user_id,
                    'title' => 'Pengambilan dialihkan ke mitra lain',
                    'message' => "Mitra {$partnerUser->name} menolak penjemputan \"{$product->title}\" (alasan: \"{$cleanReason}\"). Sistem otomatis mengalihkan ke mitra {$reassignedPartner->user->name}.",
                    'type' => NotificationType::PARTNER_TRANSFER,
                    'related_id' => $product->id,
                    'related_type' => Product::class,
                ]);

                return [
                    'status' => 'reassigned',
                    'next_partner_name' => $reassignedPartner->user->name,
                ];
            }

            $hasOtherPendingTransfer = Transaction::where('product_id', $product->id)
                ->where('type', TransactionType::PARTNER_TRANSFER)
                ->where('status', TransactionStatus::PENDING)
                ->exists();

            $hasOpenRegularTx = Transaction::where('product_id', $product->id)
                ->where('type', '!=', TransactionType::PARTNER_TRANSFER)
                ->whereIn('status', [TransactionStatus::PENDING, TransactionStatus::CONFIRMED])
                ->exists();

            if (! $hasOtherPendingTransfer && ! $hasOpenRegularTx) {
                $product->update(['status' => ProductStatus::EXPIRED]);
            }

            Notification::create([
                'user_id' => $product->user_id,
                'title' => 'Belum ada mitra pengganti tersedia',
                'message' => "Mitra {$partnerUser->name} menolak penjemputan \"{$product->title}\" (alasan: \"{$cleanReason}\"), dan saat ini belum ada mitra lain dengan kuota tersedia.",
                'type' => NotificationType::PARTNER_TRANSFER,
                'related_id' => $product->id,
                'related_type' => Product::class,
            ]);

            $admin = User::where('role', UserRole::ADMIN)->first();
            if ($admin && $admin->id !== $product->user_id) {
                Notification::create([
                    'user_id' => $admin->id,
                    'title' => 'Penolakan mitra tanpa pengganti',
                    'message' => "Mitra {$partnerUser->name} menolak \"{$product->title}\" (alasan: \"{$cleanReason}\"). Belum ada mitra aktif lain dengan kuota yang sesuai.",
                    'type' => NotificationType::PARTNER_TRANSFER,
                    'related_id' => $product->id,
                    'related_type' => Product::class,
                ]);
            }

            return [
                'status' => 'no_alternative_partner',
            ];
        });
    }

    /**
     * Proses dispute produk basi/rusak dan alihkan ke Pos Drop-Off / Mitra BUMDes
     */
    public function processDispute(Transaction $transaction, User $reporter): string
    {
        $ticketCode = "DROP-TX{$transaction->id}";

        DB::transaction(function () use ($transaction, $reporter, $ticketCode) {
            $product = $transaction->product;
            $desaName = $product->desa ?: ($reporter->desa ?: 'Replate');

            $adminBumdes = User::where('role', UserRole::ADMIN)->first();
            $adminAddress = $adminBumdes?->address ? ", {$adminBumdes->address}" : '';
            $dropAddress = "Pos Drop-Off BUMDes Desa {$desaName}{$adminAddress}";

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

            $weightKg = ($product->weight_grams > 0) ? (int) round($product->weight_grams / 1000) : max(1, (int) ($product->quantity ?? 1));

            $this->assignProductToPartner(
                product: $product,
                quantity: max(1, (int) ($transaction->quantity ?? $product->quantity ?? 1)),
                txNotes: "Tiket: {$ticketCode} | Pengambilan di {$dropAddress} (Bulk Pickup)",
                notifTitle: 'Produk Dispute Masuk ke Pos Drop-Off ({weightKg}kg)',
                notifMessage: "\"{$product->title}\" ({$weightKg}kg) dialihkan ke Pos Drop-Off BUMDes (Tiket: {$ticketCode}). Silakan ambil di Pos Drop-Off saat jadwal pengangkutan.",
                allowOverCapacityFallback: true
            );

            Report::create([
                'reporter_id' => $reporter->id,
                'product_id' => $transaction->product_id,
                'reason' => ReportReason::DISPUTE_SPOILED,
                'status' => ReportStatus::PENDING,
                'description' => "Dispute makanan basi. Tiket Drop-Off: {$ticketCode} ke Pos BUMDes.",
            ]);

            Notification::create([
                'user_id' => $transaction->seller_id,
                'title' => 'Transaksi Di-Dispute (Alih ke Pos BUMDes)',
                'message' => "Pembeli melaporkan bahwa \"{$transaction->product->title}\" basi/rusak. Silakan antarkan sisa makanan dalam kemasan tertutup ke Pos Drop-Off BUMDes dengan Tiket: {$ticketCode}.",
                'type' => NotificationType::TRANSACTION,
                'related_id' => $transaction->id,
                'related_type' => Transaction::class,
            ]);
        });

        return $ticketCode;
    }
}
