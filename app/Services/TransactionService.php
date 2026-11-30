<?php

namespace App\Services;

use App\Enums\BarterOfferStatus;
use App\Enums\NotificationType;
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
            $lockedTx->save();

            // Update stok produk
            $product = Product::where('id', $lockedTx->product_id)->lockForUpdate()->firstOrFail();
            $boughtQty = max(1, (int) ($lockedTx->quantity ?? 1));
            $currentQty = max(0, (int) ($product->quantity ?? 1));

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
                $newWeight = ($product->weight_grams > 0)
                    ? max(0, (int) round(($product->weight_grams / $currentQty) * $newQty))
                    : 0;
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
