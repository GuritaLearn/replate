<?php

namespace App\Console\Commands;

use App\Models\Product;
use App\Models\Notification;
use App\Models\PartnerProfile;
use App\Models\Transaction;
use App\Models\BarterOffer;
use App\Enums\BarterOfferStatus;
use App\Enums\NotificationType;
use App\Enums\PickupType;
use App\Enums\ProductStatus;
use App\Enums\TransactionMode;
use App\Enums\TransactionStatus;
use App\Enums\TransactionType;
use App\Services\TransactionService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class ProcessProductTimeout extends Command
{
    protected $signature = 'products:process-timeout';
    protected $description = 'Proses timeout otomatis: diskon → donasi → partner + auto-cancel transaksi gantung';

    public function handle()
    {
        $this->processExpiredPauses();
        $this->processExpiredDropPointPickups();
        $this->processStaleTransactions();
        $this->processStage1();
        $this->processStage2();
        $this->processStage3();

        $this->info('Timeout processing selesai.');
    }

    /**
     * Tangani barang yang sudah dititipkan di Pos Drop Point tetapi tidak diambil pembeli melewati batas waktu
     */
    private function processExpiredDropPointPickups(): void
    {
        $expiredPickups = Transaction::with('product')
            ->where('status', TransactionStatus::CONFIRMED)
            ->whereNotNull('dropped_off_at')
            ->whereNotNull('pickup_deadline_at')
            ->where('pickup_deadline_at', '<=', now())
            ->get();

        $service = app(TransactionService::class);
        $processed = 0;

        foreach ($expiredPickups as $transaction) {
            $outcome = $service->handleUncollectedDropPoint($transaction);
            if ($outcome !== 'skipped') {
                $processed++;
            }
        }

        $this->info("Expired drop point pickups: {$processed} diproses.");
    }

    /**
     * Unpause timer yang sudah lebih dari 12 jam
     */
    private function processExpiredPauses()
    {
        $expired = Product::where('timer_paused', true)
            ->where('timer_paused_at', '<=', now()->subHours(12))
            ->get();

        foreach ($expired as $product) {
            $product->update([
                'timer_paused' => false,
                'timer_paused_at' => null,
            ]);

            // Auto-reject semua barter offers yang masih pending
            BarterOffer::where('product_id', $product->id)
                ->where('status', BarterOfferStatus::PENDING)
                ->update(['status' => BarterOfferStatus::REJECTED]);

            Notification::create([
                'user_id' => $product->user_id,
                'title' => 'Negosiasi barter expired',
                'message' => "Waktu negosiasi untuk \"{$product->title}\" telah habis. Timer kembali berjalan.",
                'type' => NotificationType::TIMEOUT,
                'related_id' => $product->id,
                'related_type' => Product::class,
            ]);
        }

        $this->info("Expired pauses: {$expired->count()} di-unpause.");
    }

    /**
     * Auto-cancel transaksi yang menggantung
     */
    private function processStaleTransactions()
    {
        // Pending lebih dari 24 jam → cancel
        $stalePending = Transaction::where('status', TransactionStatus::PENDING)
            ->where('type', '!=', TransactionType::PARTNER_TRANSFER)
            ->where('created_at', '<=', now()->subHours(24))
            ->get();

        foreach ($stalePending as $transaction) {
            $transaction->update(['status' => TransactionStatus::CANCELLED]);

            Notification::create([
                'user_id' => $transaction->buyer_id,
                'title' => 'Transaksi otomatis dibatalkan',
                'message' => "Transaksi \"{$transaction->product->title}\" dibatalkan karena tidak dikonfirmasi dalam 24 jam.",
                'type' => NotificationType::TRANSACTION,
                'related_id' => $transaction->id,
                'related_type' => Transaction::class,
            ]);

            Notification::create([
                'user_id' => $transaction->seller_id,
                'title' => 'Transaksi otomatis dibatalkan',
                'message' => "Transaksi \"{$transaction->product->title}\" dibatalkan karena tidak dikonfirmasi dalam 24 jam.",
                'type' => NotificationType::TRANSACTION,
                'related_id' => $transaction->id,
                'related_type' => Transaction::class,
            ]);
        }

        // Transaksi SALE (COD di rumah) yang dikonfirmasi tapi belum ada proof_photo dalam 2 jam → cancel
        // Kecualikan produk drop_point karena pengambilan drop point dikelola via pickup_deadline_at
        $staleCodIds = Transaction::where('status', TransactionStatus::CONFIRMED)
            ->where('type', TransactionType::SALE)
            ->whereNull('proof_photo')
            ->whereNull('dropped_off_at')
            ->whereHas('product', function ($q) {
                $q->where('pickup_type', '!=', PickupType::DROP_POINT->value);
            })
            ->where('updated_at', '<=', now()->subHours(2))
            ->pluck('id');

        if ($staleCodIds->isNotEmpty()) {
            $staleCod = Transaction::whereIn('id', $staleCodIds)->get();
            foreach ($staleCod as $transaction) {
                $transaction->update(['status' => TransactionStatus::CANCELLED]);

                Notification::create([
                    'user_id' => $transaction->buyer_id,
                    'title' => 'Batas Waktu Pembayaran COD Habis',
                    'message' => "Sesi pembayaran COD untuk \"{$transaction->product->title}\" telah berakhir (melebihi 2 jam tanpa bukti) dan transaksi dibatalkan.",
                    'type' => NotificationType::TRANSACTION,
                    'related_id' => $transaction->id,
                    'related_type' => Transaction::class,
                ]);

                Notification::create([
                    'user_id' => $transaction->seller_id,
                    'title' => 'Transaksi COD Dibatalkan',
                    'message' => "Pembayaran COD untuk \"{$transaction->product->title}\" tidak diselesaikan dan transaksi dibatalkan otomatis.",
                    'type' => NotificationType::TRANSACTION,
                    'related_id' => $transaction->id,
                    'related_type' => Transaction::class,
                ]);
            }
        } else {
            $staleCodIds = collect();
        }

        // Confirmed lebih dari 48 jam (belum complete) → cancel
        // Kecualikan yang sudah ditangani sebagai staleCod atau sudah memiliki jadwal drop point
        $staleConfirmed = Transaction::where('status', TransactionStatus::CONFIRMED)
            ->whereNotIn('id', $staleCodIds)
            ->whereNull('dropped_off_at')
            ->where('updated_at', '<=', now()->subHours(48))
            ->get();

        foreach ($staleConfirmed as $transaction) {
            $transaction->update(['status' => TransactionStatus::CANCELLED]);

            Notification::create([
                'user_id' => $transaction->buyer_id,
                'title' => 'Transaksi expired',
                'message' => "Transaksi \"{$transaction->product->title}\" dibatalkan karena tidak diselesaikan dalam 48 jam.",
                'type' => NotificationType::TRANSACTION,
                'related_id' => $transaction->id,
                'related_type' => Transaction::class,
            ]);

            Notification::create([
                'user_id' => $transaction->seller_id,
                'title' => 'Transaksi expired',
                'message' => "Transaksi \"{$transaction->product->title}\" dibatalkan karena tidak diselesaikan dalam 48 jam.",
                'type' => NotificationType::TRANSACTION,
                'related_id' => $transaction->id,
                'related_type' => Transaction::class,
            ]);
        }

        $total = $stalePending->count() + ($staleCodIds->count()) + $staleConfirmed->count();
        $this->info("Stale transactions: {$total} dibatalkan.");
    }

    /**
     * TAHAP 1: Produk mendekati timeout → harga turun 25%
     */
    private function processStage1()
    {
        $products = Product::where('status', ProductStatus::ACTIVE)
            ->where('timer_paused', false)
            ->whereNotNull('timeout_stage1_at')
            ->where('timeout_stage1_at', '<=', now())
            ->get();

        foreach ($products as $product) {
            if ($product->price) {
                $product->discounted_price = (int) ($product->price * 0.75);
            }

            $product->status = ProductStatus::TIMEOUT_STAGE_1;
            $product->save();

            Notification::create([
                'user_id' => $product->user_id,
                'title' => 'Produk mendekati batas waktu',
                'message' => "Produk \"{$product->title}\" mendekati batas waktu. Harga telah diturunkan otomatis.",
                'type' => NotificationType::TIMEOUT,
                'related_id' => $product->id,
                'related_type' => Product::class,
            ]);
        }

        $this->info("Tahap 1: {$products->count()} produk didiskon.");
    }

    /**
     * TAHAP 2: Timeout habis
     * - Produk mode donasi masuk jendela akhir donasi (TIMEOUT_STAGE_2) sebelum dialihkan ke mitra.
     * - Produk mode jual/barter/jual+barter TIDAK berubah jadi donasi publik, melainkan langsung dialihkan ke mitra.
     */
    private function processStage2()
    {
        $products = Product::whereIn('status', [ProductStatus::ACTIVE, ProductStatus::TIMEOUT_STAGE_1])
            ->where('timer_paused', false)
            ->where('timeout_at', '<=', now())
            ->get();

        $donationCount = 0;
        $directPartnerCount = 0;

        foreach ($products as $candidate) {
            $modeVal = $candidate->transaction_mode instanceof \BackedEnum
                ? $candidate->transaction_mode->value
                : (string) $candidate->transaction_mode;

            if ($modeVal === TransactionMode::DONATE->value) {
                $movedToDonation = DB::transaction(function () use ($candidate) {
                    $product = Product::whereKey($candidate->id)->lockForUpdate()->first();

                    if (
                        ! $product
                        || ! in_array($product->status, [ProductStatus::ACTIVE, ProductStatus::TIMEOUT_STAGE_1], true)
                        || $product->timer_paused
                        || $product->timeout_at > now()
                    ) {
                        return null;
                    }

                    $product->status = ProductStatus::TIMEOUT_STAGE_2;
                    $product->save();

                    BarterOffer::where('product_id', $product->id)
                        ->where('status', BarterOfferStatus::PENDING)
                        ->update(['status' => BarterOfferStatus::REJECTED]);

                    return $product;
                });

                if ($movedToDonation) {
                    Notification::create([
                        'user_id' => $movedToDonation->user_id,
                        'title' => 'Donasi memasuki jendela akhir',
                        'message' => "Produk donasi \"{$movedToDonation->title}\" memasuki masa akhir penawaran warga sebelum dialihkan ke mitra pengolah.",
                        'type' => NotificationType::TIMEOUT,
                        'related_id' => $movedToDonation->id,
                        'related_type' => Product::class,
                    ]);
                    $donationCount++;
                }

                continue;
            }

            // Jual / Barter / Jual+Barter yang kedaluwarsa langsung dialihkan ke mitra pengolah
            $transfer = $this->transferCandidateToPartner($candidate, requireStage2Window: false);
            $this->dispatchTransferOutcome($transfer, directlyFromSaleOrBarter: true);

            if ($transfer['status'] === 'transferred') {
                $directPartnerCount++;
            }
        }

        $this->info("Tahap 2: {$donationCount} donasi masuk jendela akhir, {$directPartnerCount} produk jual/barter langsung dialihkan ke mitra.");
    }

    /**
     * TAHAP 3: Setelah jeda donasi habis (2 jam untuk siap santap, 24 jam untuk lainnya) dan tidak diklaim → alihkan ke partner (cek kuota)
     */
    private function processStage3()
    {
        $products = Product::where('status', ProductStatus::TIMEOUT_STAGE_2)
            ->where('timer_paused', false)
            ->where('timeout_at', '<=', now()->subHours(2))
            ->get();

        $transferredCount = 0;

        foreach ($products as $candidate) {
            $transfer = $this->transferCandidateToPartner($candidate, requireStage2Window: true);
            $this->dispatchTransferOutcome($transfer, directlyFromSaleOrBarter: false);

            if ($transfer['status'] === 'transferred') {
                $transferredCount++;
            }
        }

        $this->info("Tahap 3: {$transferredCount} produk dialihkan ke partner.");
    }

    private function transferCandidateToPartner(Product $candidate, bool $requireStage2Window): array
    {
        return DB::transaction(function () use ($candidate, $requireStage2Window) {
            $product = Product::whereKey($candidate->id)->lockForUpdate()->first();

            if (! $product || $product->timer_paused) {
                return ['status' => 'skipped'];
            }

            if ($requireStage2Window) {
                if ($product->status !== ProductStatus::TIMEOUT_STAGE_2) {
                    return ['status' => 'skipped'];
                }

                $categoryVal = $product->category instanceof \BackedEnum ? $product->category->value : (string) $product->category;
                $donationWindowHours = Product::donationWindowHours($categoryVal);

                if ($product->timeout_at > now()->subHours($donationWindowHours)) {
                    return ['status' => 'skipped'];
                }
            } else {
                if (! in_array($product->status, [ProductStatus::ACTIVE, ProductStatus::TIMEOUT_STAGE_1], true) || $product->timeout_at > now()) {
                    return ['status' => 'skipped'];
                }

                BarterOffer::where('product_id', $product->id)
                    ->where('status', BarterOfferStatus::PENDING)
                    ->update(['status' => BarterOfferStatus::REJECTED]);
            }

            $hasOpenTransaction = Transaction::where('product_id', $product->id)
                ->where('type', '!=', TransactionType::PARTNER_TRANSFER)
                ->whereIn('status', [TransactionStatus::PENDING, TransactionStatus::CONFIRMED])
                ->exists();

            if ($hasOpenTransaction) {
                return ['status' => 'open_transaction_pending'];
            }

            if ($product->allow_partner_transfer === false) {
                $product->update(['status' => ProductStatus::EXPIRED]);

                return [
                    'status' => 'closed_by_preference',
                    'product' => $product,
                ];
            }

            $partnerTypes = $product->eligiblePartnerTypes();
            $weightKg = ($product->weight_grams > 0) ? round($product->weight_grams / 1000) : $product->quantity;

            $partner = PartnerProfile::where('is_active', true)
                ->whereIn('partner_type', $partnerTypes)
                ->whereRaw('today_received_kg + ? <= daily_capacity_kg', [$weightKg])
                ->orderBy('id')
                ->lockForUpdate()
                ->first();

            if (! $partner) {
                return [
                    'status' => 'no_partner_capacity',
                    'product_id' => $product->id,
                    'weight_kg' => $weightKg,
                ];
            }

            $partner->increment('today_received_kg', $weightKg);

            Transaction::create([
                'transaction_code' => 'RPT-TRF-' . strtoupper(Str::random(8)),
                'product_id'       => $product->id,
                'buyer_id'         => $partner->user_id,
                'seller_id'        => $product->user_id,
                'type'             => TransactionType::PARTNER_TRANSFER,
                'status'           => TransactionStatus::PENDING,
                'partner_id'       => $partner->user_id,
            ]);

            $product->update(['status' => ProductStatus::TIMEOUT_STAGE_3]);

            return [
                'status' => 'transferred',
                'product' => $product,
                'partner' => $partner,
                'weight_kg' => $weightKg,
            ];
        });
    }

    private function dispatchTransferOutcome(array $transfer, bool $directlyFromSaleOrBarter): void
    {
        if ($transfer['status'] === 'no_partner_capacity') {
            Log::warning('Product awaits partner allocation because no eligible partner has capacity.', [
                'product_id' => $transfer['product_id'],
                'weight_kg' => $transfer['weight_kg'],
                'direct_from_sale_or_barter' => $directlyFromSaleOrBarter,
            ]);
            $this->warn("Produk {$transfer['product_id']} menunggu kuota mitra: belum ada partner dengan kapasitas tersedia.");
            return;
        }

        if ($transfer['status'] === 'closed_by_preference') {
            $product = $transfer['product'];
            Notification::create([
                'user_id' => $product->user_id,
                'title' => 'Waktu tayang produk habis',
                'message' => "Batas waktu tayang \"{$product->title}\" telah habis dan listing ditutup otomatis sesuai pilihan Anda (tidak dialihkan ke mitra).",
                'type' => NotificationType::TIMEOUT,
                'related_id' => $product->id,
                'related_type' => Product::class,
            ]);
            return;
        }

        if ($transfer['status'] !== 'transferred') {
            return;
        }

        $product = $transfer['product'];
        $partner = $transfer['partner'];
        $weightKg = $transfer['weight_kg'];
        $partner->refresh();
        $sisaKuota = $partner->daily_capacity_kg - $partner->today_received_kg;

        Notification::create([
            'user_id' => $partner->user_id,
            'title' => 'Produk dialihkan kepada Anda',
            'message' => "\"{$product->title}\" ({$weightKg}kg) dialihkan. Sisa kuota hari ini: {$sisaKuota}kg.",
            'type' => NotificationType::PARTNER_TRANSFER,
            'related_id' => $product->id,
            'related_type' => Product::class,
        ]);

        Notification::create([
            'user_id' => $product->user_id,
            'title' => 'Produk dialihkan ke mitra',
            'message' => $directlyFromSaleOrBarter
                ? "\"{$product->title}\" melewati batas waktu jual/barter dan langsung dialihkan ke {$partner->user->name}."
                : "\"{$product->title}\" dialihkan ke {$partner->user->name}.",
            'type' => NotificationType::PARTNER_TRANSFER,
            'related_id' => $product->id,
            'related_type' => Product::class,
        ]);
    }
}