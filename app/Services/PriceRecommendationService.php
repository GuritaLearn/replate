<?php

namespace App\Services;

use App\Enums\ProductCategory;
use App\Enums\ProductCondition;

class PriceRecommendationService
{
    public function estimateWeightGrams(int $rawGrams, int $quantity, string $unit): int
    {
        if ($rawGrams > 0) {
            return $rawGrams;
        }

        $safeQuantity = max(1, $quantity);
        $unitWeights = config('price_recommendations.unit_weights_grams', []);
        $perUnit = (int) ($unitWeights[$unit] ?? 300);

        return $safeQuantity * $perUnit;
    }

    /**
     * Hitung rentang saran harga per satuan produk berdasarkan kategori, kondisi, kuantitas, dan berat.
     */
    public function recommendUnitPrice(
        string $category,
        string $condition,
        int $quantity = 1,
        string $unit = 'porsi',
        int $rawWeightGrams = 0
    ): array {
        $safeQuantity = max(1, $quantity);
        $totalGrams = $this->estimateWeightGrams($rawWeightGrams, $safeQuantity, $unit);
        $unitWeightKg = ($totalGrams / $safeQuantity) / 1000;

        $isNonFood = $condition === ProductCondition::LAYAK_PAKAN_KOMPOS->value
            || $category === ProductCategory::SISA_ORGANIK->value;

        if ($isNonFood) {
            $pakanRange = config('price_recommendations.pakan_kompos_range', ['min_per_kg' => 0, 'max_per_kg' => 2000]);
            $minUnitPrice = 0;
            $maxUnitPrice = $this->roundToStep($pakanRange['max_per_kg'] * $unitWeightKg);
            $suggestedUnitPrice = 0;

            return [
                'min_unit_price' => $minUnitPrice,
                'max_unit_price' => max(500, $maxUnitPrice),
                'suggested_unit_price' => $suggestedUnitPrice,
                'unit_weight_grams' => (int) round($totalGrams / $safeQuantity),
                'total_weight_grams' => $totalGrams,
                'is_non_food' => true,
                'prefer_donation' => true,
            ];
        }

        $categories = config('price_recommendations.categories', []);
        $range = $categories[$category] ?? ['min_per_kg' => 8000, 'max_per_kg' => 15000];
        $multipliers = config('price_recommendations.condition_multipliers', []);
        $multiplier = (float) ($multipliers[$condition] ?? 1.0);

        $minFloor = (int) config('price_recommendations.minimum_food_unit_price', 500);

        $rawMin = $range['min_per_kg'] * $multiplier * $unitWeightKg;
        $rawMax = $range['max_per_kg'] * $multiplier * $unitWeightKg;

        $minUnitPrice = max($minFloor, $this->roundToStep($rawMin));
        $maxUnitPrice = max($minUnitPrice, $this->roundToStep($rawMax));
        $suggestedUnitPrice = max($minUnitPrice, $this->roundToStep(($minUnitPrice + $maxUnitPrice) / 2));

        return [
            'min_unit_price' => $minUnitPrice,
            'max_unit_price' => $maxUnitPrice,
            'suggested_unit_price' => $suggestedUnitPrice,
            'unit_weight_grams' => (int) round($totalGrams / $safeQuantity),
            'total_weight_grams' => $totalGrams,
            'is_non_food' => false,
            'prefer_donation' => false,
        ];
    }

    /**
     * Evaluasi kewajaran harga input penjual (peringatan halus, tidak memblokir).
     */
    public function evaluatePriceFairness(
        ?int $unitPrice,
        string $category,
        string $condition,
        int $quantity = 1,
        string $unit = 'porsi',
        int $rawWeightGrams = 0
    ): ?array {
        if ($unitPrice === null || $unitPrice <= 0) {
            return null;
        }

        $recommendation = $this->recommendUnitPrice($category, $condition, $quantity, $unit, $rawWeightGrams);

        if ($unitPrice <= $recommendation['max_unit_price']) {
            return null;
        }

        return [
            'status' => 'above_recommended',
            'recommended' => $recommendation,
            'message' => $recommendation['is_non_food']
                ? 'Produk pakan atau kompos umumnya lebih cepat tersalurkan melalui Donasi (Rp 0) atau harga sangat rendah per kg.'
                : sprintf(
                    'Harga ini di atas rentang saran food waste (Rp %s - Rp %s per %s). Harga diskon biasanya lebih cepat terjual sebelum batas waktu habis.',
                    number_format($recommendation['min_unit_price'], 0, ',', '.'),
                    number_format($recommendation['max_unit_price'], 0, ',', '.'),
                    $unit
                ),
        ];
    }

    private function roundToStep(float $amount): int
    {
        $step = max(1, (int) config('price_recommendations.rounding_step', 500));

        return (int) (round($amount / $step) * $step);
    }
}
