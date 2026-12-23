export const CATEGORY_OPTIONS = [
    {
        value: 'siap_santap',
        label: 'Makanan Siap Santap',
        description: 'Nasi kotak, lauk matang, atau makanan sisa katering dan warung.',
        requires_verification: false,
        min_selling_weight_grams: 500,
        forces_pakan_kompos: false,
    },
    {
        value: 'roti_kue',
        label: 'Roti & Kue',
        description: 'Roti bakery, kue pasar, atau kue tidak terjual.',
        requires_verification: false,
        min_selling_weight_grams: 500,
        forces_pakan_kompos: false,
    },
    {
        value: 'makanan_kemasan',
        label: 'Makanan Kemasan Mendekati Kedaluwarsa',
        description: 'Makanan kemasan yang masih aman dan mendekati tanggal kedaluwarsa.',
        requires_verification: false,
        min_selling_weight_grams: 500,
        forces_pakan_kompos: false,
    },
    {
        value: 'sayur',
        label: 'Sayur',
        description: 'Surplus panen atau sayur layu tetapi masih dapat dimasak atau diolah.',
        requires_verification: false,
        min_selling_weight_grams: 500,
        forces_pakan_kompos: false,
    },
    {
        value: 'buah',
        label: 'Buah',
        description: 'Buah berlebih, terlalu matang, atau tidak terjual.',
        requires_verification: false,
        min_selling_weight_grams: 500,
        forces_pakan_kompos: false,
    },
    {
        value: 'daging_ikan_telur',
        label: 'Daging, Ikan & Telur',
        description: 'Daging, ikan, atau telur berlebih yang masih aman dan disimpan dengan benar.',
        requires_verification: false,
        min_selling_weight_grams: 500,
        forces_pakan_kompos: false,
    },
    {
        value: 'bahan_pokok',
        label: 'Bahan Pokok & Bahan Mentah Lainnya',
        description: 'Beras, tepung, bumbu, umbi, atau bahan mentah berlebih.',
        requires_verification: false,
        min_selling_weight_grams: 500,
        forces_pakan_kompos: false,
    },
    {
        value: 'olahan_umkm',
        label: 'Produk Olahan UMKM',
        description: 'Produk olahan awetan seperti keripik, selai, abon, atau fermentasi.',
        requires_verification: true,
        min_selling_weight_grams: 1000,
        forces_pakan_kompos: false,
    },
    {
        value: 'sisa_organik',
        label: 'Sisa Organik untuk Pakan atau Kompos',
        description: 'Kulit buah, ampas, atau sisa dapur yang tidak untuk konsumsi manusia.',
        requires_verification: false,
        min_selling_weight_grams: 500,
        forces_pakan_kompos: true,
    },
];

export const CATEGORY_LABELS = {
    siap_santap: 'Makanan Siap Santap',
    roti_kue: 'Roti & Kue',
    makanan_kemasan: 'Makanan Kemasan Mendekati Kedaluwarsa',
    sayur: 'Sayur',
    buah: 'Buah',
    daging_ikan_telur: 'Daging, Ikan & Telur',
    bahan_pokok: 'Bahan Pokok & Bahan Mentah Lainnya',
    olahan_umkm: 'Produk Olahan UMKM',
    sisa_organik: 'Sisa Organik untuk Pakan atau Kompos',
    roti_kemasan: 'Roti & Kue',
    sayur_buah: 'Sayur',
    mentah: 'Bahan Pokok & Bahan Mentah Lainnya',
    olahan: 'Produk Olahan UMKM',
    hasil_bumi: 'Sayur',
};

export const CATEGORY_COLORS = {
    siap_santap: 'green',
    roti_kue: 'amber',
    makanan_kemasan: 'amber',
    sayur: 'green',
    buah: 'green',
    daging_ikan_telur: 'red',
    bahan_pokok: 'blue',
    olahan_umkm: 'amber',
    sisa_organik: 'orange',
    roti_kemasan: 'amber',
    sayur_buah: 'green',
    mentah: 'blue',
    olahan: 'amber',
    hasil_bumi: 'green',
};

export const CONDITION_OPTIONS = [
    {
        value: 'layak_konsumsi',
        label: 'Layak Konsumsi Langsung',
        short_label: 'Siap Konsumsi',
        description: 'Masih aman dan siap dimakan atau diminum tanpa dimasak ulang.',
        color: 'border-green-400 bg-green-50',
    },
    {
        value: 'layak_olah',
        label: 'Layak Konsumsi, Perlu Dimasak / Diolah',
        short_label: 'Perlu Dimasak',
        description: 'Aman untuk manusia jika dimasak atau diolah hingga matang sebelum dikonsumsi.',
        color: 'border-amber-400 bg-amber-50',
    },
    {
        value: 'layak_pakan_kompos',
        label: 'Pakan Hewan atau Kompos — Tidak untuk Manusia',
        short_label: 'Pakan Hewan / Kompos',
        description: 'Tidak untuk konsumsi manusia. Gunakan khusus sebagai pakan hewan atau bahan kompos.',
        color: 'border-red-400 bg-red-50',
    },
];

export const CONDITION_STYLE_MAP = {
    layak_konsumsi: {
        label: 'Siap Konsumsi',
        style: 'text-emerald-800 bg-emerald-50 border-emerald-200',
        indexStyle: 'text-green-700 bg-green-50 border-green-200',
    },
    layak_olah: {
        label: 'Perlu Dimasak',
        style: 'text-amber-800 bg-amber-50 border-amber-200',
        indexStyle: 'text-amber-700 bg-amber-50 border-amber-200',
    },
    layak_pakan_kompos: {
        label: 'Pakan Hewan / Kompos',
        style: 'text-orange-800 bg-orange-50 border-orange-200',
        indexStyle: 'text-orange-700 bg-orange-50 border-orange-200',
    },
};

export const UNIT_OPTIONS = [
    { value: 'porsi', label: 'Porsi' },
    { value: 'bungkus', label: 'Bungkus' },
    { value: 'kotak', label: 'Kotak / Box' },
    { value: 'pcs', label: 'Pcs / Buah' },
    { value: 'kg', label: 'Kilogram (kg)' },
    { value: 'ikat', label: 'Ikat' },
    { value: 'liter', label: 'Liter' },
    { value: 'paket', label: 'Paket' },
];

export function getCategoryLabel(category) {
    return CATEGORY_LABELS[category] ?? category ?? '-';
}

export function getConditionLabel(condition) {
    return CONDITION_STYLE_MAP[condition]?.label ?? condition ?? '-';
}

export function getCategoryMeta(categoryValue, serverOptions = null) {
    const list = Array.isArray(serverOptions) && serverOptions.length > 0 ? serverOptions : CATEGORY_OPTIONS;
    return list.find((item) => item.value === categoryValue) ?? list[0];
}

export function detectTagCompatibilityWarning({ title = '', description = '', category = '', condition = '' }) {
    if (category === 'sisa_organik' && condition !== 'layak_pakan_kompos') {
        return {
            keyword: 'sisa organik',
            message: 'Sisa organik wajib menggunakan kondisi "Pakan Hewan atau Kompos — Tidak untuk Manusia".',
            targetCondition: 'layak_pakan_kompos',
        };
    }

    const text = `${title} ${description}`.toLowerCase();
    const nonFoodMatches = ['pupuk', 'kompos', 'kotoran', 'maggot', 'bangkai'].filter((kw) =>
        new RegExp(`\\b${kw}\\b`, 'i').test(text)
    );
    if (nonFoodMatches.length > 0 && ['layak_konsumsi', 'layak_olah'].includes(condition)) {
        return {
            keyword: nonFoodMatches[0],
            message: `Produk terdeteksi mengandung "${nonFoodMatches[0]}" yang bukan untuk konsumsi manusia. Pilih "Pakan Hewan atau Kompos".`,
            targetCondition: 'layak_pakan_kompos',
        };
    }

    const wasteMatches = ['limbah', 'sampah', 'pakan ternak', 'pakan lele', 'pakan ayam'].filter((kw) =>
        new RegExp(`\\b${kw}\\b`, 'i').test(text)
    );
    if (wasteMatches.length > 0 && condition === 'layak_konsumsi') {
        return {
            keyword: wasteMatches[0],
            message: `Produk dengan indikasi "${wasteMatches[0]}" tidak boleh ditandai "Layak Konsumsi Langsung". Pilih "Pakan Hewan atau Kompos".`,
            targetCondition: 'layak_pakan_kompos',
        };
    }

    return null;
}
