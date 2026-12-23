<?php

namespace App\Models;

use App\Enums\TransactionStatus;
use App\Enums\TransactionType;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Transaction extends Model
{
    use HasFactory;

    protected $fillable = [
        'transaction_code',
        'product_id',
        'buyer_id',
        'seller_id',
        'partner_id',
        'type',
        'status',
        'price',
        'quantity',
        'weight_grams',
        'notes',
        'barter_notes',
        'proof_photo',
        'completed_at',
        'dropped_off_at',
        'pickup_deadline_at',
    ];

    protected function casts(): array
    {
        return [
            'type' => TransactionType::class,
            'status' => TransactionStatus::class,
            'price' => 'integer',
            'quantity' => 'integer',
            'weight_grams' => 'integer',
            'completed_at' => 'datetime',
            'dropped_off_at' => 'datetime',
            'pickup_deadline_at' => 'datetime',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (Transaction $transaction) {
            if ($transaction->weight_grams === null && $transaction->product_id) {
                $product = Product::find($transaction->product_id);

                if ($product) {
                    $type = $transaction->type instanceof \BackedEnum
                        ? $transaction->type->value
                        : (string) $transaction->type;

                    if ($type === TransactionType::PARTNER_TRANSFER->value && $transaction->quantity === null) {
                        $transaction->quantity = $product->quantity;
                    }

                    $transaction->weight_grams = $product->weightForQuantity(
                        max(1, (int) ($transaction->quantity ?? 1))
                    );
                }
            }

            if (empty($transaction->transaction_code)) {
                $typeVal = $transaction->type instanceof \BackedEnum ? $transaction->type->value : (string) $transaction->type;
                $prefix = match ($typeVal) {
                    TransactionType::BARTER->value, 'barter' => 'RPT-BRT-',
                    TransactionType::DONATION->value, 'donation' => 'RPT-DON-',
                    TransactionType::PARTNER_TRANSFER->value, 'partner_transfer' => 'RPT-TRF-',
                    default => 'RPT-TX-',
                };
                $transaction->transaction_code = $prefix . strtoupper(\Illuminate\Support\Str::random(8));
            }
        });
    }

    // ==================== RELASI ====================

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function buyer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'buyer_id');
    }

    public function seller(): BelongsTo
    {
        return $this->belongsTo(User::class, 'seller_id');
    }

    public function partner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'partner_id');
    }

    public function reviews(): \Illuminate\Database\Eloquent\Relations\HasMany
    {
        return $this->hasMany(Review::class);
    }
}