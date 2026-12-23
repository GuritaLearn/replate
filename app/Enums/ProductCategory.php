<?php

namespace App\Enums;

enum ProductCategory: string
{
    case SIAP_SANTAP = 'siap_santap';
    case ROTI_KUE = 'roti_kue';
    case MAKANAN_KEMASAN = 'makanan_kemasan';
    case SAYUR = 'sayur';
    case BUAH = 'buah';
    case DAGING_IKAN_TELUR = 'daging_ikan_telur';
    case BAHAN_POKOK = 'bahan_pokok';
    case OLAHAN_UMKM = 'olahan_umkm';
    case SISA_ORGANIK = 'sisa_organik';

    // Nilai lama dipertahankan agar data lama tetap valid dan dapat dimigrasikan di UI.
    case ROTI_KEMASAN = 'roti_kemasan';
    case SAYUR_BUAH = 'sayur_buah';

    public function label(): string
    {
        return match ($this) {
            self::SIAP_SANTAP => 'Makanan Siap Santap',
            self::ROTI_KUE => 'Roti & Kue',
            self::MAKANAN_KEMASAN => 'Makanan Kemasan Mendekati Kedaluwarsa',
            self::SAYUR => 'Sayur',
            self::BUAH => 'Buah',
            self::DAGING_IKAN_TELUR => 'Daging, Ikan & Telur',
            self::BAHAN_POKOK => 'Bahan Pokok & Bahan Mentah Lainnya',
            self::OLAHAN_UMKM => 'Produk Olahan UMKM',
            self::SISA_ORGANIK => 'Sisa Organik untuk Pakan atau Kompos',
            self::ROTI_KEMASAN => 'Roti & Kue',
            self::SAYUR_BUAH => 'Sayur & Buah',
        };
    }

    public function description(): string
    {
        return match ($this) {
            self::SIAP_SANTAP => 'Nasi kotak, lauk matang, atau makanan sisa katering dan warung.',
            self::ROTI_KUE => 'Roti bakery, kue pasar, atau kue tidak terjual.',
            self::MAKANAN_KEMASAN => 'Makanan kemasan yang masih aman dan mendekati kedaluwarsa.',
            self::SAYUR => 'Surplus panen atau sayur layu tetapi masih dapat dimasak atau diolah.',
            self::BUAH => 'Buah berlebih, terlalu matang, atau tidak terjual.',
            self::DAGING_IKAN_TELUR => 'Daging, ikan, atau telur berlebih yang masih aman dan disimpan dengan benar.',
            self::BAHAN_POKOK => 'Beras, tepung, bumbu, umbi, atau bahan mentah berlebih.',
            self::OLAHAN_UMKM => 'Produk olahan awetan seperti keripik, selai, abon, atau fermentasi.',
            self::SISA_ORGANIK => 'Kulit buah, ampas, atau sisa dapur yang tidak untuk konsumsi manusia.',
            self::ROTI_KEMASAN => 'Roti bakery, kue pasar, atau produk kemasan mendekati kedaluwarsa.',
            self::SAYUR_BUAH => 'Surplus panen, sayur agak layu, atau buah terlalu matang.',
        };
    }

    public function requiresVerification(): bool
    {
        return $this === self::OLAHAN_UMKM;
    }

    public function minimumSellingWeightGrams(): int
    {
        return $this === self::OLAHAN_UMKM ? 1000 : 500;
    }

    public function forcesPakanKomposCondition(): bool
    {
        return $this === self::SISA_ORGANIK;
    }

    public static function options(): array
    {
        $activeCases = [
            self::SIAP_SANTAP,
            self::ROTI_KUE,
            self::MAKANAN_KEMASAN,
            self::SAYUR,
            self::BUAH,
            self::DAGING_IKAN_TELUR,
            self::BAHAN_POKOK,
            self::OLAHAN_UMKM,
            self::SISA_ORGANIK,
        ];

        return array_map(static fn (self $case) => [
            'value' => $case->value,
            'label' => $case->label(),
            'description' => $case->description(),
            'requires_verification' => $case->requiresVerification(),
            'min_selling_weight_grams' => $case->minimumSellingWeightGrams(),
            'forces_pakan_kompos' => $case->forcesPakanKomposCondition(),
        ], $activeCases);
    }
}
