<?php

use App\Enums\ProductCategory;
use App\Enums\ProductCondition;

return [
    /*
    |--------------------------------------------------------------------------
    | Estimasi Berat Default Per Satuan (dalam gram)
    |--------------------------------------------------------------------------
    */
    'unit_weights_grams' => [
        'kg' => 1000,
        'gram' => 1,
        'liter' => 1000,
        'porsi' => 350,
        'kotak' => 400,
        'bungkus' => 400,
        'ikat' => 300,
        'pcs' => 150,
        'paket' => 300,
    ],

    /*
    |--------------------------------------------------------------------------
    | Acuan Rentang Harga Food Waste Per Kilogram (Rupiah)
    |--------------------------------------------------------------------------
    | Angka ini berfungsi sebagai saran harga awal yang realistis untuk produk
    | surplus pangan / food waste per 1.000 gram sebelum disesuaikan kondisi.
    */
    
    'categories' => [
        ProductCategory::SIAP_SANTAP->value => [
            'min_per_kg' => 10000,
            'max_per_kg' => 20000,
        ],
        ProductCategory::ROTI_KUE->value => [
            'min_per_kg' => 12000,
            'max_per_kg' => 25000,
        ],
        ProductCategory::MAKANAN_KEMASAN->value => [
            'min_per_kg' => 12000,
            'max_per_kg' => 22000,
        ],
        ProductCategory::SAYUR->value => [
            'min_per_kg' => 3000,
            'max_per_kg' => 7000,
        ],
        ProductCategory::BUAH->value => [
            'min_per_kg' => 4000,
            'max_per_kg' => 8000,
        ],
        ProductCategory::DAGING_IKAN_TELUR->value => [
            'min_per_kg' => 15000,
            'max_per_kg' => 30000,
        ],
        ProductCategory::BAHAN_POKOK->value => [
            'min_per_kg' => 8000,
            'max_per_kg' => 18000,
        ],
        ProductCategory::OLAHAN_UMKM->value => [
            'min_per_kg' => 15000,
            'max_per_kg' => 35000,
        ],
        ProductCategory::SISA_ORGANIK->value => [
            'min_per_kg' => 0,
            'max_per_kg' => 2000,
        ],
        ProductCategory::ROTI_KEMASAN->value => [
            'min_per_kg' => 12000,
            'max_per_kg' => 25000,
        ],
        ProductCategory::SAYUR_BUAH->value => [
            'min_per_kg' => 3500,
            'max_per_kg' => 7500,
        ],
    ],

    /*
    |--------------------------------------------------------------------------
    | Pengali Harga Berdasarkan Kondisi Produk
    |--------------------------------------------------------------------------
    */
    'condition_multipliers' => [
        ProductCondition::LAYAK_KONSUMSI->value => 1.0,
        ProductCondition::LAYAK_OLAH->value => 0.75,
        ProductCondition::LAYAK_PAKAN_KOMPOS->value => 0.0,
    ],

    /*
    |--------------------------------------------------------------------------
    | Rentang Harga Khusus Pakan Hewan atau Kompos per Kg
    |--------------------------------------------------------------------------
    */
    'pakan_kompos_range' => [
        'min_per_kg' => 0,
        'max_per_kg' => 2000,
    ],

    'rounding_step' => 500,
    'minimum_food_unit_price' => 500,
];
