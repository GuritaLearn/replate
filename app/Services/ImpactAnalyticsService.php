<?php

namespace App\Services;

use App\Enums\TransactionStatus;
use App\Enums\TransactionType;
use App\Enums\UserRole;
use App\Models\Product;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;

class ImpactAnalyticsService
{
    /**
     * Hitung ringkasan metrik dampak lingkungan & ekonomi komprehensif
     */
    public function getGlobalImpact(): array
    {
        // Total berat sampah makanan terselamatkan dari transaksi selesai
        $totalWeightGrams = Transaction::where('transactions.status', TransactionStatus::COMPLETED)
            ->sum('transactions.weight_grams');

        $missingWeightSnapshots = Transaction::where('status', TransactionStatus::COMPLETED)
            ->whereNull('weight_grams')
            ->count();

        $totalKg = round($totalWeightGrams / 1000, 1);

        // These are internal estimates, not measured environmental outcomes.
        $co2ReductionKg = round($totalKg * 2.5, 1);

        $humanConsumptionGrams = Transaction::where('transactions.status', TransactionStatus::COMPLETED)
            ->join('products', 'transactions.product_id', '=', 'products.id')
            ->where('transactions.type', '!=', TransactionType::PARTNER_TRANSFER)
            ->whereIn('products.condition', ['layak_konsumsi', 'layak_olah'])
            ->sum('transactions.weight_grams');
        $mealsEquivalent = (int) floor($humanConsumptionGrams / 350);

        // Total perputaran ekonomi / nilai manfaat transaksi yang selesai
        $totalEconomicValue = Transaction::where('status', TransactionStatus::COMPLETED)
            ->sum('price');

        // Total transaksi selesai
        $totalCompletedTransactions = Transaction::where('status', TransactionStatus::COMPLETED)->count();

        // Jumlah anggota komunitas desa & mitra
        $totalUsers = User::whereIn('role', [UserRole::USER, UserRole::VERIFIED_SELLER])->count();
        $totalPartners = User::where('role', UserRole::PARTNER)->count();
        $totalProducts = Product::count();

        $breakdowns = $this->aggregateBreakdowns(
            Transaction::where('transactions.status', TransactionStatus::COMPLETED),
            (float) $totalWeightGrams
        );

        return [
            'total_weight_kg' => $totalKg,
            'total_co2_kg' => $co2ReductionKg,
            'total_meals_saved' => $mealsEquivalent,
            'total_economic_value' => (int) $totalEconomicValue,
            'total_completed_tx' => $totalCompletedTransactions,
            'transactions_missing_weight_snapshot' => $missingWeightSnapshots,
            'total_users' => $totalUsers,
            'total_partners' => $totalPartners,
            'total_products' => $totalProducts,
            'categories' => $breakdowns['categories'],
            'modes' => $breakdowns['modes'],
            'villages' => $breakdowns['villages'],
        ];
    }

    /**
     * Ambil Leaderboard Warga Penyelamat Pangan Teraktif
     * Menggunakan single aggregated query per user melalui DB-level GROUP BY
     */
    public function getLeaderboard(int $limit = 10): array
    {
        // Ambil semua user aktif sekaligus dengan statistik via subquery agregasi
        $users = User::whereIn('role', [UserRole::USER, UserRole::VERIFIED_SELLER])
            ->where('is_blacklisted', false)
            ->get();

        // Ambil aggregasi berat & jumlah transaksi dalam 2 query saja (bukan N+1)
        $weightData = \Illuminate\Support\Facades\DB::table('transactions')
            ->where('transactions.status', TransactionStatus::COMPLETED->value)
            ->select(
                \Illuminate\Support\Facades\DB::raw('CASE WHEN transactions.buyer_id IS NOT NULL THEN transactions.buyer_id END as uid_buyer'),
                \Illuminate\Support\Facades\DB::raw('CASE WHEN transactions.seller_id IS NOT NULL THEN transactions.seller_id END as uid_seller'),
                'transactions.buyer_id',
                'transactions.seller_id',
                'transactions.weight_grams',
                'transactions.id as tx_id'
            )
            ->get();

        // Hitung per user dari data mentah (PHP aggregation, hanya 1 query DB)
        $statsMap = [];
        foreach ($weightData as $row) {
            foreach ([$row->buyer_id, $row->seller_id] as $uid) {
                if (!$uid) continue;
                if (!isset($statsMap[$uid])) {
                    $statsMap[$uid] = ['weight_grams' => 0, 'tx_count' => 0, 'tx_ids' => []];
                }
                if (!in_array($row->tx_id, $statsMap[$uid]['tx_ids'])) {
                    $statsMap[$uid]['tx_ids'][] = $row->tx_id;
                    $statsMap[$uid]['tx_count']++;
                }
                $statsMap[$uid]['weight_grams'] += (int) $row->weight_grams;
            }
        }

        $ranked = $users->map(function (User $user) use ($statsMap) {
            $stats = $statsMap[$user->id] ?? ['weight_grams' => 0, 'tx_count' => 0];
            $weightKg = round($stats['weight_grams'] / 1000, 1);
            $co2Kg = round($weightKg * 2.5, 1);

            return [
                'id'              => $user->id,
                'name'            => $user->name,
                'desa'            => $user->desa ?? 'Desa Replate',
                'kecamatan'       => $user->kecamatan ?? '-',
                'role'            => $user->role instanceof \BackedEnum ? $user->role->value : $user->role,
                'points'          => (int) ($user->points ?? 0),
                'weight_saved_kg' => $weightKg,
                'co2_saved_kg'    => $co2Kg,
                'completed_tx'    => $stats['tx_count'],
                'level_title'     => $this->getUserLevelTitle($weightKg),
            ];
        })
        ->sortByDesc(fn ($u) => ($u['weight_saved_kg'] * 100) + $u['points'])
        ->values();

        return $ranked->take($limit)
            ->map(fn ($item, $index) => array_merge($item, ['rank' => $index + 1]))
            ->toArray();
    }

    /**
     * Daftar Badge Pencapaian Komunitas untuk User Tertentu
     */
    public function getUserBadges(User $user): array
    {
        $weightSavedGrams = Transaction::where('transactions.status', TransactionStatus::COMPLETED)
            ->where(function ($q) use ($user) {
                $q->where('transactions.buyer_id', $user->id)
                  ->orWhere('transactions.seller_id', $user->id);
            })
            ->sum('transactions.weight_grams');

        $weightKg = round($weightSavedGrams / 1000, 1);

        $barterCount = Transaction::where('status', TransactionStatus::COMPLETED)
            ->where('type', TransactionType::BARTER)
            ->where(function ($q) use ($user) {
                $q->where('buyer_id', $user->id)->orWhere('seller_id', $user->id);
            })->count();

        $donationCount = Transaction::where('status', TransactionStatus::COMPLETED)
            ->where('type', TransactionType::DONATION)
            ->where(function ($q) use ($user) {
                $q->where('buyer_id', $user->id)->orWhere('seller_id', $user->id);
            })->count();

        $productCount = Product::where('user_id', $user->id)->count();

        $badges = [
            [
                'id' => 'pioneer',
                'title' => 'Warga Baru',
                'description' => 'Mendaftar dan bergabung menjadi warga peduli pangan di desa.',
                'icon' => 'leaf',
                'category' => 'Warga',
                'unlocked' => true,
                'progress' => '1/1',
                'unlocked_at' => $user->created_at->locale('id')->translatedFormat('d M Y'),
            ],
            [
                'id' => 'first_rescue',
                'title' => 'Penyelamat Pemula',
                'description' => 'Menyelamatkan minimal 1 kg makanan agar tidak mubazir.',
                'icon' => 'medal_bronze',
                'category' => 'Penyelamatan',
                'unlocked' => $weightKg >= 1.0,
                'progress' => min($weightKg, 1.0) . ' / 1.0 kg',
                'unlocked_at' => $weightKg >= 1.0 ? 'Tercapai' : null,
            ],
            [
                'id' => 'food_hero',
                'title' => 'Pahlawan Pangan',
                'description' => 'Menyelamatkan total 10 kg makanan untuk sesama warga.',
                'icon' => 'medal_silver',
                'category' => 'Penyelamatan',
                'unlocked' => $weightKg >= 10.0,
                'progress' => min($weightKg, 10.0) . ' / 10.0 kg',
                'unlocked_at' => $weightKg >= 10.0 ? 'Tercapai' : null,
            ],
            [
                'id' => 'circular_knight',
                'title' => 'Penggerak Desa',
                'description' => 'Menyelamatkan lebih dari 50 kg makanan dari potensi terbuang.',
                'icon' => 'medal_gold',
                'category' => 'Penyelamatan',
                'unlocked' => $weightKg >= 50.0,
                'progress' => min($weightKg, 50.0) . ' / 50.0 kg',
                'unlocked_at' => $weightKg >= 50.0 ? 'Tercapai' : null,
            ],
            [
                'id' => 'barter_master',
                'title' => 'Sahabat Barter',
                'description' => 'Menyelesaikan minimal 3 kali saling tukar bahan pangan.',
                'icon' => 'refresh_cw',
                'category' => 'Gotong Royong',
                'unlocked' => $barterCount >= 3,
                'progress' => min($barterCount, 3) . ' / 3 kali',
                'unlocked_at' => $barterCount >= 3 ? 'Tercapai' : null,
            ],
            [
                'id' => 'generous_donor',
                'title' => 'Suka Berbagi',
                'description' => 'Menyalurkan minimal 1 kali donasi pangan untuk warga yang membutuhkan.',
                'icon' => 'heart',
                'category' => 'Kemanusiaan',
                'unlocked' => $donationCount >= 1,
                'progress' => min($donationCount, 1) . ' / 1 donasi',
                'unlocked_at' => $donationCount >= 1 ? 'Tercapai' : null,
            ],
            [
                'id' => 'active_seller',
                'title' => 'Warga Berdaya',
                'description' => 'Memposting minimal 5 produk pangan berlebih di Replate.',
                'icon' => 'shopping_bag',
                'category' => 'Pemberdayaan',
                'unlocked' => $productCount >= 5,
                'progress' => min($productCount, 5) . ' / 5 produk',
                'unlocked_at' => $productCount >= 5 ? 'Tercapai' : null,
            ],
        ];

        return [
            'badges' => $badges,
            'total_unlocked' => count(array_filter($badges, fn ($b) => $b['unlocked'])),
            'total_badges' => count($badges),
            'user_stats' => [
                'weight_saved_kg' => $weightKg,
                'co2_saved_kg' => round($weightKg * 2.5, 1),
                'barter_count' => $barterCount,
                'donation_count' => $donationCount,
                'level_title' => $this->getUserLevelTitle($weightKg),
            ],
        ];
    }

    /**
     * Laporan dampak transaksi dengan faktor estimasi internal Replate.
     */
    public function getEsgReport(string $period = 'all'): array
    {
        $baseQuery = $this->completedTransactionsForPeriod($period);

        $totalWeightGrams = (float) (clone $baseQuery)->sum('transactions.weight_grams');
        $totalKg = round($totalWeightGrams / 1000, 2);
        $totalTons = round($totalKg / 1000, 3);

        $co2AvoidedKg = round($totalKg * 2.5, 1);
        $co2AvoidedTons = round($co2AvoidedKg / 1000, 2);
        $methaneAvoidedKg = round($totalKg * 0.105, 2);

        $waterSavedLiters = round($totalKg * 250);

        $humanConsumptionGrams = (float) (clone $baseQuery)
            ->join('products', 'transactions.product_id', '=', 'products.id')
            ->where('transactions.type', '!=', TransactionType::PARTNER_TRANSFER)
            ->whereIn('products.condition', ['layak_konsumsi', 'layak_olah'])
            ->sum('transactions.weight_grams');
        $consumptionKg = round($humanConsumptionGrams / 1000, 1);

        $compostPakanKg = round((float) (clone $baseQuery)
            ->join('products', 'transactions.product_id', '=', 'products.id')
            ->where(function (Builder $q) {
                $q->where('transactions.type', TransactionType::PARTNER_TRANSFER)
                    ->orWhere('products.condition', 'layak_pakan_kompos');
            })
            ->sum('transactions.weight_grams') / 1000, 1);

        $totalEconomicVal = (int) (clone $baseQuery)->sum('price');
        $totalCompletedTx = (clone $baseQuery)->count();
        $mealsSaved = (int) floor($humanConsumptionGrams / 350);
        $missingWeightSnapshots = (clone $baseQuery)
            ->whereNull('weight_grams')
            ->count();

        $breakdowns = $this->aggregateBreakdowns($baseQuery, $totalWeightGrams);

        return [
            'period' => $period,
            'generated_at' => now()->timezone('Asia/Jakarta')->locale('id')->translatedFormat('d F Y, H:i') . ' WIB',
            'metrics' => [
                'total_food_rescued_kg' => $totalKg,
                'total_food_rescued_tons' => $totalTons,
                'co2_avoided_kg' => $co2AvoidedKg,
                'co2_avoided_tons' => $co2AvoidedTons,
                'methane_avoided_kg' => $methaneAvoidedKg,
                'water_footprint_saved_liters' => $waterSavedLiters,
                'meals_distributed' => $mealsSaved,
                'economic_circular_value' => $totalEconomicVal,
                'completed_tx' => $totalCompletedTx,
                'human_consumption_kg' => $consumptionKg,
                'compost_feed_kg' => $compostPakanKg,
                'transactions_missing_weight_snapshot' => $missingWeightSnapshots,
            ],
            'categories' => $breakdowns['categories'],
            'modes' => $breakdowns['modes'],
            'villages' => $breakdowns['villages'],
            'standards' => [
                'framework' => 'Asumsi internal Replate berdasarkan catatan berat transaksi selesai, bukan audit atau pengukuran lapangan pihak ketiga',
                'emission_factor' => '2,50 kg CO2e per kg pangan terselamatkan',
                'methane_factor' => '0,105 kg CH4 per kg pangan terselamatkan',
                'water_factor' => '250 liter air per kg pangan terselamatkan',
            ],
        ];
    }

    private function aggregateBreakdowns(Builder $baseQuery, float $totalWeightGrams): array
    {
        $completedTransactions = (clone $baseQuery)
            ->join('products', 'transactions.product_id', '=', 'products.id')
            ->select('products.category', 'products.condition', 'transactions.weight_grams', 'transactions.id')
            ->get();

        $categoryBuckets = [
            'siap_santap' => ['name' => 'Makanan Siap Santap', 'weight_grams' => 0, 'tx_count' => 0],
            'roti_kue' => ['name' => 'Roti & Kue', 'weight_grams' => 0, 'tx_count' => 0],
            'makanan_kemasan' => ['name' => 'Makanan Kemasan', 'weight_grams' => 0, 'tx_count' => 0],
            'sayur' => ['name' => 'Sayur', 'weight_grams' => 0, 'tx_count' => 0],
            'buah' => ['name' => 'Buah', 'weight_grams' => 0, 'tx_count' => 0],
            'daging_ikan_telur' => ['name' => 'Daging, Ikan & Telur', 'weight_grams' => 0, 'tx_count' => 0],
            'bahan_pokok' => ['name' => 'Bahan Pokok & Bahan Mentah Lainnya', 'weight_grams' => 0, 'tx_count' => 0],
            'produk_olahan' => ['name' => 'Produk Olahan UMKM', 'weight_grams' => 0, 'tx_count' => 0],
            'pakan_kompos' => ['name' => 'Sisa Organik untuk Pakan atau Kompos', 'weight_grams' => 0, 'tx_count' => 0],
        ];

        foreach ($completedTransactions as $tx) {
            $cat = $tx->category instanceof \BackedEnum ? $tx->category->value : $tx->category;
            $cond = $tx->condition instanceof \BackedEnum ? $tx->condition->value : $tx->condition;
            $weight = (int) ($tx->weight_grams ?? 0);

            if ($cond === 'layak_pakan_kompos' || $cat === 'sisa_organik') {
                $bucketKey = 'pakan_kompos';
            } elseif ($cat === 'siap_santap' || ($cat === 'olahan' && $cond === 'layak_konsumsi')) {
                $bucketKey = 'siap_santap';
            } elseif (in_array($cat, ['roti_kue', 'roti_kemasan'], true)) {
                $bucketKey = 'roti_kue';
            } elseif ($cat === 'makanan_kemasan') {
                $bucketKey = 'makanan_kemasan';
            } elseif ($cat === 'olahan_umkm' || $cat === 'olahan') {
                $bucketKey = 'produk_olahan';
            } elseif (in_array($cat, ['sayur', 'sayur_buah', 'hasil_bumi'], true)) {
                $bucketKey = 'sayur';
            } elseif ($cat === 'buah') {
                $bucketKey = 'buah';
            } elseif ($cat === 'daging_ikan_telur') {
                $bucketKey = 'daging_ikan_telur';
            } else {
                $bucketKey = 'bahan_pokok';
            }

            $categoryBuckets[$bucketKey]['weight_grams'] += $weight;
            $categoryBuckets[$bucketKey]['tx_count'] += 1;
        }

        $categoryStats = [];
        foreach ($categoryBuckets as $key => $data) {
            if ($data['tx_count'] > 0 || $totalWeightGrams == 0.0) {
                $weightKg = round($data['weight_grams'] / 1000, 1);
                $pct = $totalWeightGrams > 0 ? round(($data['weight_grams'] / $totalWeightGrams) * 100, 1) : 0;
                $categoryStats[$key] = [
                    'label' => $data['name'],
                    'weight_kg' => $weightKg,
                    'percentage' => $pct,
                    'transactions' => $data['tx_count'],
                ];
            }
        }

        $modeStats = (clone $baseQuery)
            ->select('type', DB::raw('COUNT(*) as count'), DB::raw('SUM(price) as total_amount'), DB::raw('SUM(weight_grams) as total_weight_grams'))
            ->groupBy('type')
            ->get()
            ->mapWithKeys(function ($item) {
                $typeKey = $item->type instanceof \BackedEnum ? $item->type->value : $item->type;
                return [$typeKey => [
                    'count' => (int) $item->count,
                    'total_amount' => (int) ($item->total_amount ?? 0),
                    'weight_kg' => round(((int) ($item->total_weight_grams ?? 0)) / 1000, 1),
                ]];
            })->toArray();

        $villageStats = (clone $baseQuery)
            ->join('products', 'transactions.product_id', '=', 'products.id')
            ->whereNotNull('products.desa')
            ->where('products.desa', '!=', '')
            ->select('products.desa', 'products.kecamatan', DB::raw('SUM(transactions.weight_grams) as total_weight'), DB::raw('COUNT(transactions.id) as count'))
            ->groupBy('products.desa', 'products.kecamatan')
            ->orderByDesc('total_weight')
            ->limit(6)
            ->get()
            ->map(function ($item) {
                return [
                    'desa' => $item->desa,
                    'kecamatan' => $item->kecamatan,
                    'weight_kg' => round($item->total_weight / 1000, 1),
                    'count' => (int) $item->count,
                ];
            })->toArray();

        return [
            'categories' => $categoryStats,
            'modes' => $modeStats,
            'villages' => $villageStats,
        ];
    }

    private function completedTransactionsForPeriod(string $period): Builder
    {
        $query = Transaction::where('transactions.status', TransactionStatus::COMPLETED);

        if (!in_array($period, ['month', 'year'], true)) {
            return $query;
        }

        $start = $period === 'month' ? now()->startOfMonth() : now()->startOfYear();
        $end = $period === 'month' ? $start->copy()->addMonth() : $start->copy()->addYear();

        return $query->where(function (Builder $dateQuery) use ($start, $end) {
            $dateQuery->where(function (Builder $completedAtQuery) use ($start, $end) {
                $completedAtQuery
                    ->whereNotNull('transactions.completed_at')
                    ->where('transactions.completed_at', '>=', $start)
                    ->where('transactions.completed_at', '<', $end);
            })->orWhere(function (Builder $legacyQuery) use ($start, $end) {
                $legacyQuery
                    ->whereNull('transactions.completed_at')
                    ->where('transactions.updated_at', '>=', $start)
                    ->where('transactions.updated_at', '<', $end);
            });
        });
    }

    public function getSellerReputationMap(array $userIds): array
    {
        $uniqueIds = array_values(array_unique(array_filter(array_map('intval', $userIds))));
        if ($uniqueIds === []) {
            return [];
        }

        $weightRows = Transaction::where('status', TransactionStatus::COMPLETED)
            ->where(function ($q) use ($uniqueIds) {
                $q->whereIn('buyer_id', $uniqueIds)
                    ->orWhereIn('seller_id', $uniqueIds);
            })
            ->get(['buyer_id', 'seller_id', 'weight_grams']);

        $weightByUser = [];
        $soldCountByUser = [];
        foreach ($weightRows as $row) {
            $grams = (int) ($row->weight_grams ?? 0);
            if ($row->buyer_id && in_array((int) $row->buyer_id, $uniqueIds, true)) {
                $bid = (int) $row->buyer_id;
                $weightByUser[$bid] = ($weightByUser[$bid] ?? 0) + $grams;
            }
            if ($row->seller_id && in_array((int) $row->seller_id, $uniqueIds, true)) {
                $sid = (int) $row->seller_id;
                $weightByUser[$sid] = ($weightByUser[$sid] ?? 0) + $grams;
                $soldCountByUser[$sid] = ($soldCountByUser[$sid] ?? 0) + 1;
            }
        }

        $reviewStats = \App\Models\Review::whereIn('reviewee_id', $uniqueIds)
            ->selectRaw('reviewee_id, COUNT(*) as rating_count, AVG(rating) as rating_avg')
            ->groupBy('reviewee_id')
            ->get()
            ->keyBy('reviewee_id');

        $result = [];
        foreach ($uniqueIds as $uid) {
            $weightKg = round(($weightByUser[$uid] ?? 0) / 1000, 1);
            $rev = $reviewStats->get($uid);
            $ratingCount = $rev ? (int) $rev->rating_count : 0;

            $result[$uid] = [
                'level_title' => $this->getUserLevelTitle($weightKg),
                'weight_saved_kg' => $weightKg,
                'completed_tx' => $soldCountByUser[$uid] ?? 0,
                'rating_avg' => $ratingCount > 0 ? round((float) $rev->rating_avg, 1) : 0.0,
                'rating_count' => $ratingCount,
            ];
        }

        return $result;
    }

    public function getUserLevelTitle(float $weightKg): string
    {
        if ($weightKg >= 50) return 'Penggerak Desa';
        if ($weightKg >= 25) return 'Pejuang Pangan';
        if ($weightKg >= 10) return 'Pahlawan Pangan';
        if ($weightKg >= 1) return 'Penyelamat Aktif';
        return 'Warga Peduli';
    }
}
