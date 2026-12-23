const DEFAULT_CONFIG = {
    unit_weights_grams: {
        kg: 1000,
        gram: 1,
        liter: 1000,
        porsi: 350,
        kotak: 400,
        bungkus: 400,
        ikat: 300,
        pcs: 150,
        paket: 300,
    },
    categories: {
        siap_santap: { min_per_kg: 10000, max_per_kg: 20000 },
        roti_kue: { min_per_kg: 12000, max_per_kg: 25000 },
        makanan_kemasan: { min_per_kg: 12000, max_per_kg: 22000 },
        sayur: { min_per_kg: 3000, max_per_kg: 7000 },
        buah: { min_per_kg: 4000, max_per_kg: 8000 },
        daging_ikan_telur: { min_per_kg: 15000, max_per_kg: 30000 },
        bahan_pokok: { min_per_kg: 8000, max_per_kg: 18000 },
        olahan_umkm: { min_per_kg: 15000, max_per_kg: 35000 },
        sisa_organik: { min_per_kg: 0, max_per_kg: 2000 },
        roti_kemasan: { min_per_kg: 12000, max_per_kg: 25000 },
        sayur_buah: { min_per_kg: 3500, max_per_kg: 7500 },
    },
    condition_multipliers: {
        layak_konsumsi: 1.0,
        layak_olah: 0.75,
        layak_pakan_kompos: 0.0,
    },
    pakan_kompos_range: { min_per_kg: 0, max_per_kg: 2000 },
    rounding_step: 500,
    minimum_food_unit_price: 500,
};

function mergeConfig(serverConfig) {
    if (!serverConfig) return DEFAULT_CONFIG;
    return {
        ...DEFAULT_CONFIG,
        ...serverConfig,
        unit_weights_grams: { ...DEFAULT_CONFIG.unit_weights_grams, ...(serverConfig.unit_weights_grams || {}) },
        categories: { ...DEFAULT_CONFIG.categories, ...(serverConfig.categories || {}) },
        condition_multipliers: { ...DEFAULT_CONFIG.condition_multipliers, ...(serverConfig.condition_multipliers || {}) },
        pakan_kompos_range: { ...DEFAULT_CONFIG.pakan_kompos_range, ...(serverConfig.pakan_kompos_range || {}) },
    };
}

function roundToStep(amount, step = 500) {
    const safeStep = Math.max(1, step);
    return Math.round(amount / safeStep) * safeStep;
}

export function estimateWeightGrams(rawGrams, quantity, unit, serverConfig = null) {
    const parsedRaw = Number(rawGrams) || 0;
    if (parsedRaw > 0) return parsedRaw;

    const cfg = mergeConfig(serverConfig);
    const safeQty = Math.max(1, parseInt(quantity, 10) || 1);
    const perUnit = Number(cfg.unit_weights_grams[unit] ?? 300);
    return safeQty * perUnit;
}

export function getPriceRecommendation({
    category = 'sayur_buah',
    condition = 'layak_konsumsi',
    quantity = 1,
    unit = 'porsi',
    weightGrams = 0,
    config: serverConfig = null,
}) {
    const cfg = mergeConfig(serverConfig);
    const safeQty = Math.max(1, parseInt(quantity, 10) || 1);
    const totalGrams = estimateWeightGrams(weightGrams, safeQty, unit, cfg);
    const unitWeightGrams = Math.round(totalGrams / safeQty);
    const unitWeightKg = unitWeightGrams / 1000;

    const isNonFood = condition === 'layak_pakan_kompos' || category === 'sisa_organik';

    if (isNonFood) {
        const maxUnitPrice = Math.max(500, roundToStep(cfg.pakan_kompos_range.max_per_kg * unitWeightKg, cfg.rounding_step));
        return {
            minUnitPrice: 0,
            maxUnitPrice,
            suggestedUnitPrice: 0,
            unitWeightGrams,
            totalWeightGrams: totalGrams,
            isNonFood: true,
            preferDonation: true,
        };
    }

    const range = cfg.categories[category] ?? { min_per_kg: 8000, max_per_kg: 15000 };
    const multiplier = Number(cfg.condition_multipliers[condition] ?? 1.0);
    const minFloor = Number(cfg.minimum_food_unit_price ?? 500);

    const minUnitPrice = Math.max(minFloor, roundToStep(range.min_per_kg * multiplier * unitWeightKg, cfg.rounding_step));
    const maxUnitPrice = Math.max(minUnitPrice, roundToStep(range.max_per_kg * multiplier * unitWeightKg, cfg.rounding_step));
    const suggestedUnitPrice = Math.max(minUnitPrice, roundToStep((minUnitPrice + maxUnitPrice) / 2, cfg.rounding_step));

    return {
        minUnitPrice,
        maxUnitPrice,
        suggestedUnitPrice,
        unitWeightGrams,
        totalWeightGrams: totalGrams,
        isNonFood: false,
        preferDonation: false,
    };
}

export function evaluatePriceFairness({
    price,
    category,
    condition,
    quantity,
    unit,
    weightGrams,
    config = null,
}) {
    const parsedPrice = parseInt(price, 10);
    if (!parsedPrice || parsedPrice <= 0) {
        return null;
    }

    const recommendation = getPriceRecommendation({
        category,
        condition,
        quantity,
        unit,
        weightGrams,
        config,
    });

    if (parsedPrice <= recommendation.maxUnitPrice) {
        return null;
    }

    const formattedMin = recommendation.minUnitPrice.toLocaleString('id-ID');
    const formattedMax = recommendation.maxUnitPrice.toLocaleString('id-ID');

    return {
        status: 'above_recommended',
        recommendation,
        message: recommendation.isNonFood
            ? 'Produk pakan atau kompos umumnya lebih cepat tersalurkan melalui Donasi (Rp 0) atau harga sangat rendah per kg.'
            : `Harga ini di atas rentang saran food waste (Rp ${formattedMin} - Rp ${formattedMax} per ${unit || 'satuan'}). Harga diskon membantu produk cepat terjual sebelum batas waktu habis.`,
    };
}
