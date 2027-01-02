<?php

namespace App\Models;

use App\Enums\PickupType;
use App\Enums\ProductCategory;
use App\Enums\ProductCondition;
use App\Enums\ProductStatus;
use App\Enums\TransactionMode;
use App\Enums\TransactionStatus;
use App\Enums\TransactionType;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Product extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'title',
        'description',
        'photo',
        'photos',
        'category',
        'condition',
        'weight_grams',
        'quantity',
        'unit',
        'transaction_mode',
        'price',
        'discounted_price',
        'barter_description',
        'desa',
        'kecamatan',
        'pickup_address',
        'pickup_notes',
        'pickup_type',
        'timeout_at',
        'timeout_stage1_at',
        'expired_at',
        'status',
        'timer_paused',
        'timer_paused_at',
        'allow_partner_transfer',
    ];

    protected $appends = [
        'all_photos',
    ];

    protected function casts(): array
    {
        return [
            'photos' => 'array',
            'status' => ProductStatus::class,
            'category' => ProductCategory::class,
            'condition' => ProductCondition::class,
            'transaction_mode' => TransactionMode::class,
            'pickup_type' => PickupType::class,
            'timeout_at' => 'datetime',
            'timeout_stage1_at' => 'datetime',
            'expired_at' => 'datetime',
            'timer_paused_at' => 'datetime',
            'timer_paused' => 'boolean',
            'allow_partner_transfer' => 'boolean',
            'price' => 'integer',
            'discounted_price' => 'integer',
            'weight_grams' => 'integer',
            'quantity' => 'integer',
        ];
    }

    public function getAllPhotosAttribute(): array
    {
        $list = is_array($this->photos) ? $this->photos : [];
        if ($this->photo) {
            array_unshift($list, $this->photo);
        }

        return array_values(array_unique(array_filter($list, fn ($p) => is_string($p) && trim($p) !== '')));
    }

    // ==================== RELASI ====================

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function transactions(): HasMany
    {
        return $this->hasMany(Transaction::class);
    }

    public function barterOffers(): HasMany
    {
        return $this->hasMany(BarterOffer::class);
    }

    public function reports(): HasMany
    {
        return $this->hasMany(Report::class);
    }

    public function weightForQuantity(int $quantity): int
    {
        $stockQuantity = max(0, (int) $this->quantity);
        $totalWeight = max(0, (int) $this->weight_grams);

        if ($quantity <= 0 || $stockQuantity === 0 || $totalWeight === 0) {
            return 0;
        }

        return (int) round($totalWeight * min($quantity, $stockQuantity) / $stockQuantity);
    }

    public function scopeMarketplaceAvailable(Builder $query): Builder
    {
        $siapSantapDonationCutoff = now()->subHours(self::donationWindowHours(ProductCategory::SIAP_SANTAP->value));
        $defaultDonationCutoff = now()->subHours(self::donationWindowHours());

        return $query
            ->where('quantity', '>', 0)
            ->whereRaw(
                'quantity > COALESCE((SELECT SUM(COALESCE(quantity, 1)) FROM transactions WHERE transactions.product_id = products.id AND transactions.type != ? AND transactions.status IN (?, ?)), 0)',
                [
                    TransactionType::PARTNER_TRANSFER->value,
                    TransactionStatus::PENDING->value,
                    TransactionStatus::CONFIRMED->value,
                ]
            )
            ->where(function (Builder $query) use ($siapSantapDonationCutoff, $defaultDonationCutoff) {
                $query->where(function (Builder $query) {
                    $query->whereIn('status', [
                        ProductStatus::ACTIVE,
                        ProductStatus::TIMEOUT_STAGE_1,
                    ])->where(function (Builder $query) {
                        $query->where('timer_paused', true)
                            ->orWhereNull('timeout_at')
                            ->orWhere('timeout_at', '>', now());
                    });
                })->orWhere(function (Builder $query) use ($siapSantapDonationCutoff, $defaultDonationCutoff) {
                    $query->where('status', ProductStatus::TIMEOUT_STAGE_2)
                        ->where(function (Builder $query) use ($siapSantapDonationCutoff, $defaultDonationCutoff) {
                            $query->where('timer_paused', true)
                                ->orWhereNull('timeout_at')
                                ->orWhere(function (Builder $query) use ($siapSantapDonationCutoff) {
                                    $query->where('category', ProductCategory::SIAP_SANTAP->value)
                                        ->where('timeout_at', '>', $siapSantapDonationCutoff);
                                })
                                ->orWhere(function (Builder $query) use ($defaultDonationCutoff) {
                                    $query->where('category', '!=', ProductCategory::SIAP_SANTAP->value)
                                        ->where('timeout_at', '>', $defaultDonationCutoff);
                                });
                        });
                });
            });
    }

    public function isExpiredOnMarketplace(): bool
    {
        if ($this->timer_paused || $this->timeout_at === null) {
            return false;
        }

        $statusVal = $this->status instanceof \BackedEnum ? $this->status->value : (string) $this->status;

        if (in_array($statusVal, [ProductStatus::ACTIVE->value, ProductStatus::TIMEOUT_STAGE_1->value], true)) {
            return $this->timeout_at->lte(now());
        }

        if ($statusVal === ProductStatus::TIMEOUT_STAGE_2->value) {
            $categoryVal = $this->category instanceof \BackedEnum ? $this->category->value : (string) $this->category;
            return $this->timeout_at->lte(now()->subHours(self::donationWindowHours($categoryVal)));
        }

        return false;
    }

    // ==================== HELPER ====================

    /**
     * Tentukan durasi tayang default (dalam menit) berdasarkan kategori dan kondisi produk
     */
    public static function resolveTimeoutMinutes(string $condition, ?string $category = null): int
    {
        if ($condition === ProductCondition::LAYAK_PAKAN_KOMPOS->value || $category === ProductCategory::SISA_ORGANIK->value) {
            return $category === ProductCategory::SIAP_SANTAP->value
                ? 24 * 60
                : 7 * 24 * 60;
        }

        if ($category !== null) {
            return match ($category) {
                ProductCategory::SIAP_SANTAP->value => $condition === ProductCondition::LAYAK_OLAH->value ? 6 * 60 : 4 * 60,
                ProductCategory::ROTI_KUE->value, ProductCategory::ROTI_KEMASAN->value => 24 * 60,
                ProductCategory::MAKANAN_KEMASAN->value => 72 * 60,
                ProductCategory::SAYUR->value, ProductCategory::BUAH->value, ProductCategory::SAYUR_BUAH->value => $condition === ProductCondition::LAYAK_OLAH->value ? 72 * 60 : 24 * 60,
                ProductCategory::DAGING_IKAN_TELUR->value => $condition === ProductCondition::LAYAK_OLAH->value ? 24 * 60 : 12 * 60,
                ProductCategory::BAHAN_POKOK->value => $condition === ProductCondition::LAYAK_OLAH->value ? 5 * 24 * 60 : 48 * 60,
                ProductCategory::OLAHAN_UMKM->value => 14 * 24 * 60,
                default => 48 * 60,
            };
        }

        return match ($condition) {
            ProductCondition::LAYAK_KONSUMSI->value => 48 * 60,
            ProductCondition::LAYAK_OLAH->value => 5 * 24 * 60,
            ProductCondition::LAYAK_PAKAN_KOMPOS->value => 7 * 24 * 60,
            default => 30 * 24 * 60,
        };
    }

    /**
     * Hitung timeout_at efektif berdasarkan kategori, kondisi, dan batas kedaluwarsa opsional
     */
    public static function calculateTimeout(string $condition, ?string $category = null, ?Carbon $expiredAt = null): Carbon
    {
        $now = now();
        $defaultTimeout = $now->copy()->addMinutes(self::resolveTimeoutMinutes($condition, $category));

        if ($expiredAt !== null && $expiredAt->greaterThan($now) && $expiredAt->lessThan($defaultTimeout)) {
            return $expiredAt->copy();
        }

        return $defaultTimeout;
    }

    /**
     * Hitung timeout stage 1 (75% dari durasi efektif)
     */
    public static function calculateTimeoutStage1(string $condition, ?string $category = null, ?Carbon $expiredAt = null): Carbon
    {
        $now = now();
        $effectiveTimeout = self::calculateTimeout($condition, $category, $expiredAt);
        $totalMinutes = max(1, (int) $now->diffInMinutes($effectiveTimeout, false));

        return $now->copy()->addMinutes((int) round($totalMinutes * 0.75));
    }

    /**
     * Jeda waktu di jalur donasi sebelum dialihkan ke mitra (dalam jam)
     */
    public static function donationWindowHours(?string $category = null): int
    {
        return $category === ProductCategory::SIAP_SANTAP->value ? 2 : 24;
    }

    /**
     * Daftar tipe mitra pengolah yang sesuai untuk produk ini saat dialihkan/dispute
     */
    public function eligiblePartnerTypes(): array
    {
        $categoryVal = $this->category instanceof \BackedEnum ? $this->category->value : (string) $this->category;
        $conditionVal = $this->condition instanceof \BackedEnum ? $this->condition->value : (string) $this->condition;

        if ($categoryVal === ProductCategory::SIAP_SANTAP->value) {
            return ['kompos', 'maggot'];
        }

        return match ($conditionVal) {
            ProductCondition::LAYAK_KONSUMSI->value,
            ProductCondition::LAYAK_OLAH->value => ['umkm', 'kompos', 'maggot'],
            ProductCondition::LAYAK_PAKAN_KOMPOS->value => ['peternak', 'kompos', 'maggot'],
            default => ['kompos'],
        };
    }
}