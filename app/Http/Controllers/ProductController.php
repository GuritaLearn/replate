<?php

namespace App\Http\Controllers;

use App\Enums\PickupType;
use App\Enums\ProductCategory;
use App\Enums\ProductCondition;
use App\Enums\ProductStatus;
use App\Enums\TransactionMode;
use App\Enums\TransactionStatus;
use App\Enums\TransactionType;
use App\Enums\UserRole;
use App\Models\Product;
use App\Models\Review;
use App\Models\Transaction;
use App\Models\User;
use App\Services\ImageService;
use App\Services\ImpactAnalyticsService;
use App\Services\PriceRecommendationService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class ProductController extends Controller
{
    public function __construct(
        protected ImageService $imageService,
        protected PriceRecommendationService $priceRecommendationService
    ) {}
    /**
     * Marketplace — tampilkan produk berbasis desa setempat (hyperlocal)
     */
    public function index(Request $request, ImpactAnalyticsService $impactService)
    {
        $user = $request->user();
        $userVillage = $user?->desa;
        $userKecamatan = $user?->kecamatan;

        $regions = config('banyuwangi_regions', []);
        $availableKecamatan = array_keys($regions);
        sort($availableKecamatan, SORT_STRING);

        $availableVillages = [];
        foreach ($regions as $kecamatan => $villages) {
            foreach ($villages as $desa) {
                $availableVillages[] = compact('kecamatan', 'desa');
            }
        }
        usort($availableVillages, static function ($left, $right) {
            $districtOrder = strnatcasecmp($left['kecamatan'], $right['kecamatan']);

            return $districtOrder !== 0
                ? $districtOrder
                : strnatcasecmp($left['desa'], $right['desa']);
        });

        // Tentukan desa yang sedang ditampilkan:
        // 1. Parameter eksplisit di request ?desa=... (bisa nama desa atau 'all')
        // 2. Default desa user yang sedang login (jika ada dan tidak memilih filter kecamatan lain)
        // 3. Fallback jika tidak ada pilihan: biarkan semua atau desa user
        $selectedVillage = $request->input('desa');
        $selectedKecamatan = $request->input('kecamatan');
        $currentVillage = null;
        $currentKecamatan = $selectedKecamatan;

        if ($selectedVillage !== null && $selectedVillage !== '') {
            $currentVillage = $selectedVillage;
        } elseif ($selectedKecamatan) {
            // Jika user memfilter kecamatan tapi belum memilih desa, jangan paksa kunci ke desa user jika kecamatannya beda
            $currentVillage = 'all';
        } elseif ($userVillage) {
            $currentVillage = $userVillage;
        } else {
            $currentVillage = 'all';
        }

        if (! $currentKecamatan && $userVillage && $currentVillage === $userVillage) {
            $currentKecamatan = $userKecamatan;
        }

        $query = Product::with('user')
            ->marketplaceAvailable();

        // Kunci produk ke desa setempat (kecuali 'all' atau kosong)
        if ($currentVillage && $currentVillage !== 'all') {
            $query->where('desa', $currentVillage);
        }

        if ($currentKecamatan) {
            $query->where('kecamatan', $currentKecamatan);
        }

        // Filter berdasarkan mode transaksi
        if ($request->filled('mode')) {
            $query->where('transaction_mode', $request->mode);
        }

        // Search berdasarkan judul
        if ($request->filled('search')) {
            $query->where('title', 'like', '%' . $request->search . '%');
        }

        // Hitung jumlah per scope sebelum filter scope/kategori/kondisi diterapkan
        $scopeCounts = [
            'konsumsi' => (clone $query)->whereIn('condition', [
                ProductCondition::LAYAK_KONSUMSI,
                ProductCondition::LAYAK_OLAH,
            ])->count(),
            'pakan_kompos' => (clone $query)->where('condition', ProductCondition::LAYAK_PAKAN_KOMPOS)->count(),
        ];

        $requestedScope = $request->input('scope');
        if (in_array($requestedScope, ['konsumsi', 'pakan_kompos', 'all'], true)) {
            $scope = $requestedScope;
        } elseif (
            $request->input('condition') === ProductCondition::LAYAK_PAKAN_KOMPOS->value
            || $request->input('category') === ProductCategory::SISA_ORGANIK->value
        ) {
            $scope = 'pakan_kompos';
        } else {
            $scope = 'konsumsi';
        }

        if ($scope === 'pakan_kompos') {
            $query->where('condition', ProductCondition::LAYAK_PAKAN_KOMPOS);
        } elseif ($scope === 'konsumsi') {
            $query->whereIn('condition', [
                ProductCondition::LAYAK_KONSUMSI,
                ProductCondition::LAYAK_OLAH,
            ]);
        }

        // Filter berdasarkan kategori
        if ($request->filled('category')) {
            $query->where('category', $request->category);
        }

        // Filter berdasarkan kondisi
        if ($request->filled('condition')) {
            $query->where('condition', $request->condition);
        }

        // Sorting
        $sort = $request->get('sort', 'newest');
        $query = match ($sort) {
            'price_low' => $query->orderBy('price', 'asc'),
            'price_high' => $query->orderBy('price', 'desc'),
            'timeout' => $query->orderBy('timeout_at', 'asc'),
            default => $query->orderBy('created_at', 'desc'), // newest
        };

        $products = $query->paginate(16)->withQueryString();

        $sellerIds = $products->getCollection()
            ->pluck('user_id')
            ->filter()
            ->unique()
            ->values()
            ->all();
        $reputationMap = $impactService->getSellerReputationMap($sellerIds);

        $products->getCollection()->transform(function (Product $item) use ($reputationMap) {
            $rep = $reputationMap[$item->user_id] ?? [
                'level_title' => 'Warga Peduli',
                'weight_saved_kg' => 0.0,
                'completed_tx' => 0,
                'rating_avg' => 0.0,
                'rating_count' => 0,
            ];
            $item->setAttribute('seller_reputation', array_merge($rep, [
                'points' => (int) ($item->user?->points ?? 0),
            ]));

            return $item;
        });

        $filters = $request->only(['category', 'condition', 'mode', 'kecamatan', 'search', 'sort', 'desa']);
        $filters['scope'] = $scope;

        return Inertia::render('Marketplace/Index', [
            'products'            => $products,
            'filters'             => $filters,
            'scopeCounts'         => $scopeCounts,
            'availableKecamatan'  => $availableKecamatan,
            'availableVillages'   => $availableVillages,
            'currentVillage'      => $currentVillage,
            'currentKecamatan'    => $currentKecamatan,
            'userVillage'         => $userVillage,
            'userKecamatan'       => $userKecamatan,
            'isUserVillage'       => $userVillage
                && $currentVillage === $userVillage
                && $currentKecamatan === $userKecamatan,
        ]);
    }

    /**
     * Detail produk
     */
    public function show(Product $product, Request $request, ImpactAnalyticsService $impactService)
    {
        $product->load('user');

        // Hitung stok yang sedang dalam proses transaksi (pending / confirmed)
        $reservedQty = (int) Transaction::where('product_id', $product->id)
            ->where('type', '!=', TransactionType::PARTNER_TRANSFER)
            ->whereIn('status', [TransactionStatus::PENDING, TransactionStatus::CONFIRMED])
            ->sum('quantity');

        $availableQty = max(0, (int) ($product->quantity ?? 0) - $reservedQty);
        $isExpired = $product->isExpiredOnMarketplace();

        $reputationMap = $impactService->getSellerReputationMap([(int) $product->user_id]);
        $rep = $reputationMap[$product->user_id] ?? [
            'level_title' => 'Warga Peduli',
            'weight_saved_kg' => 0.0,
            'completed_tx' => 0,
            'rating_avg' => 0.0,
            'rating_count' => 0,
        ];

        $sellerReputation = array_merge($rep, [
            'points' => (int) ($product->user?->points ?? 0),
        ]);

        $authUser = $request->user();
        $dailyDonationQuota = null;
        if ($authUser) {
            $usedToday = Transaction::where('buyer_id', $authUser->id)
                ->where('type', TransactionType::DONATION)
                ->where('status', '!=', TransactionStatus::CANCELLED)
                ->whereDate('created_at', today())
                ->count();

            $dailyDonationQuota = [
                'used' => $usedToday,
                'limit' => TransactionController::DAILY_DONATION_CLAIM_LIMIT,
            ];
        }

        return Inertia::render('Marketplace/Show', [
            'product' => $product,
            'reservedQty' => $reservedQty,
            'availableQty' => $availableQty,
            'isExpired' => $isExpired,
            'sellerReputation' => $sellerReputation,
            'dailyDonationQuota' => $dailyDonationQuota,
        ]);
    }

    /**
     * Form upload produk
     */
    public function create(Request $request)
    {
        $user = $request->user();
        if ($user->isAdmin()) {
            return redirect()->route('admin.dashboard')->with('error', 'Admin tidak memiliki akses untuk upload produk.');
        }
        if ($user->isPartner()) {
            return redirect()->route('partner.dashboard')->with('error', 'Mitra tidak memiliki akses untuk upload produk.');
        }

        return Inertia::render('Marketplace/Create', $this->formMetadataProps());
    }

    /**
     * Simpan produk baru
     */
    public function store(Request $request)
    {
        $user = $request->user();

        if ($user->isAdmin() || $user->isPartner()) {
            return back()->with('error', 'Akun admin atau mitra tidak dapat mengunggah produk.');
        }

        // Cek lokasi
        if (empty($user->desa) || empty($user->kecamatan)) {
            return redirect()->route('profile.edit')->with('error', 'Lengkapi lokasi (desa & kecamatan) di profil Anda sebelum upload produk.');
        }

        // Cek kategori olahan UMKM hanya untuk verified seller
        $selectedCategory = ProductCategory::tryFrom((string) $request->category);
        if ($selectedCategory?->requiresVerification() && $user->role !== UserRole::VERIFIED_SELLER) {
            return back()->withErrors(['category' => 'Hanya penjual olahan terverifikasi yang bisa upload produk olahan UMKM.']);
        }

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'photo' => 'nullable|image|max:2048',
            'photos' => 'nullable|array|max:5',
            'photos.*' => 'image|max:2048',
            'category' => ['required', Rule::enum(ProductCategory::class)],
            'condition' => ['required', Rule::enum(ProductCondition::class)],
            'weight_grams' => 'nullable|integer|min:0',
            'quantity' => 'required|integer|min:1',
            'unit' => 'required|string|in:gram,kg,pcs,porsi,kotak,bungkus,liter,ikat,paket',
            'transaction_mode' => ['required', Rule::enum(TransactionMode::class)],
            'price' => 'nullable|integer|min:0',
            'expired_at' => 'nullable|date|after:now',
            'barter_description' => 'nullable|string',
            'pickup_address' => 'nullable|string|max:500',
            'pickup_notes' => 'nullable|string|max:255',
            'pickup_type' => ['required', Rule::enum(PickupType::class)],
            'allow_partner_transfer' => 'nullable|boolean',
        ]);

        $uploadedFiles = [];
        if ($request->hasFile('photos')) {
            foreach ($request->file('photos') as $file) {
                if ($file) {
                    $uploadedFiles[] = $file;
                }
            }
        }
        if ($request->hasFile('photo')) {
            array_unshift($uploadedFiles, $request->file('photo'));
        }

        if (empty($uploadedFiles)) {
            return back()->withErrors(['photo' => 'Minimal 1 foto produk wajib diunggah.'])->withInput();
        }
        if (count($uploadedFiles) > 5) {
            return back()->withErrors(['photos' => 'Maksimal 5 foto produk dapat diunggah.'])->withInput();
        }

        // Validasi: jual harus ada harga
        if (in_array($validated['transaction_mode'], [TransactionMode::SELL->value, TransactionMode::SELL_AND_BARTER->value]) && empty($validated['price'])) {
            return back()->withErrors(['price' => 'Harga wajib diisi untuk mode jual.']);
        }

        // Validasi: barter harus ada deskripsi
        if (in_array($validated['transaction_mode'], [TransactionMode::BARTER->value, TransactionMode::SELL_AND_BARTER->value]) && empty($validated['barter_description'])) {
            return back()->withErrors(['barter_description' => 'Deskripsi barter wajib diisi.']);
        }

        // Validasi kata larangan sesuai tag kondisi
        if ($tagError = $this->validateTagCompatibility($validated)) {
            return back()->withErrors(['condition' => $tagError])->withInput();
        }

        // Upload multi-foto teroptimasi (maks 5 foto; foto pertama jadi cover utama)
        $storedPhotos = [];
        foreach ($uploadedFiles as $file) {
            $storedPhotos[] = $this->imageService->storeOptimized($file, 'products');
        }
        $photoPath = $storedPhotos[0];

        // Hitung timeout efektif (kategori + kondisi + batas kedaluwarsa opsional)
        $expiredAt = ! empty($validated['expired_at']) ? Carbon::parse($validated['expired_at']) : null;
        $timeoutAt = Product::calculateTimeout($validated['condition'], $validated['category'], $expiredAt);
        $timeoutStage1At = Product::calculateTimeoutStage1($validated['condition'], $validated['category'], $expiredAt);

        // Estimasi berat otomatis jika kosong/0
        $weightGrams = $this->estimateWeightGrams(
            (int) ($validated['weight_grams'] ?? 0),
            (int) $validated['quantity'],
            $validated['unit']
        );

        if ($weightError = $this->minimumSellingWeightError($validated, $weightGrams)) {
            return back()->withErrors(['weight_grams' => $weightError])->withInput();
        }

        // Simpan produk
        $product = Product::create([
            'user_id' => $user->id,
            'title' => $validated['title'],
            'description' => $validated['description'],
            'photo' => $photoPath,
            'photos' => $storedPhotos,
            'category' => $validated['category'],
            'condition' => $validated['condition'],
            'weight_grams' => $weightGrams,
            'quantity' => $validated['quantity'],
            'unit' => $validated['unit'],
            'transaction_mode' => $validated['transaction_mode'],
            'price' => $validated['price'] ?? null,
            'barter_description' => $validated['barter_description'] ?? null,
            'desa' => $user->desa ?? '',
            'kecamatan' => $user->kecamatan ?? '',
            'pickup_type' => $validated['pickup_type'],
            'pickup_address' => $validated['pickup_address'] ?? $user->address,
            'pickup_notes' => $validated['pickup_notes'] ?? null,
            'timeout_at' => $timeoutAt,
            'timeout_stage1_at' => $timeoutStage1At,
            'expired_at' => $expiredAt,
            'status' => ProductStatus::ACTIVE,
            'allow_partner_transfer' => $request->has('allow_partner_transfer')
                ? $request->boolean('allow_partner_transfer')
                : true,
        ]);

        return redirect()->route('marketplace')->with('success', 'Produk berhasil diunggah!');
    }

    /**
     * Produk saya
     */
    public function myProducts(Request $request)
    {
        $user = $request->user();
        if ($user->isAdmin()) {
            return redirect()->route('admin.dashboard');
        }
        if ($user->isPartner()) {
            return redirect()->route('partner.dashboard');
        }

        $products = Product::where('user_id', $user->id)
            ->orderBy('created_at', 'desc')
            ->get();

        return Inertia::render('Marketplace/MyProducts', [
            'products' => $products,
        ]);
    }

    /**
     * Form edit produk
     */
    public function edit(Product $product, Request $request)
    {
        // Pastikan hanya pemilik yang bisa edit
        if ($product->user_id !== $request->user()->id) {
            return redirect()->route('products.mine')->with('error', 'Anda tidak memiliki akses.');
        }

        return Inertia::render('Marketplace/Edit', array_merge([
            'product' => $product,
        ], $this->formMetadataProps()));
    }

    /**
     * Update produk
     */
    public function update(Request $request, Product $product)
    {
        if ($product->user_id !== $request->user()->id) {
            return redirect()->route('products.mine')->with('error', 'Anda tidak memiliki akses.');
        }

        $selectedCategory = ProductCategory::tryFrom((string) $request->category);
        if ($selectedCategory?->requiresVerification() && $request->user()->role !== UserRole::VERIFIED_SELLER) {
            return back()->withErrors(['category' => 'Hanya penjual olahan terverifikasi yang bisa upload produk olahan UMKM.']);
        }

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'photo' => 'nullable|image|max:2048',
            'photos' => 'nullable|array|max:5',
            'photos.*' => 'image|max:2048',
            'existing_photos' => 'nullable|array|max:5',
            'existing_photos.*' => 'string',
            'has_photos_payload' => 'nullable|boolean',
            'category' => ['required', Rule::enum(ProductCategory::class)],
            'condition' => ['required', Rule::enum(ProductCondition::class)],
            'weight_grams' => 'nullable|integer|min:0',
            'quantity' => 'required|integer|min:1',
            'unit' => 'required|string|in:gram,kg,pcs,porsi,kotak,bungkus,liter,ikat,paket',
            'transaction_mode' => ['required', Rule::enum(TransactionMode::class)],
            'price' => 'nullable|integer|min:0',
            'expired_at' => 'nullable|date|after:now',
            'barter_description' => 'nullable|string',
            'pickup_type' => ['nullable', Rule::enum(PickupType::class)],
            'pickup_address' => 'nullable|string|max:500',
            'pickup_notes' => 'nullable|string|max:255',
            'allow_partner_transfer' => 'nullable|boolean',
        ]);

        // Validasi kata larangan sesuai tag kondisi
        if ($tagError = $this->validateTagCompatibility($validated)) {
            return back()->withErrors(['condition' => $tagError])->withInput();
        }

        // Estimasi berat otomatis jika kosong/0
        $weightGrams = $this->estimateWeightGrams(
            (int) ($validated['weight_grams'] ?? 0),
            (int) $validated['quantity'],
            $validated['unit']
        );

        if ($weightError = $this->minimumSellingWeightError($validated, $weightGrams)) {
            return back()->withErrors(['weight_grams' => $weightError])->withInput();
        }

        $validated['weight_grams'] = $weightGrams;
        $expiredAt = ! empty($validated['expired_at']) ? Carbon::parse($validated['expired_at']) : null;
        $validated['expired_at'] = $expiredAt;

        if ($request->has('allow_partner_transfer')) {
            $validated['allow_partner_transfer'] = $request->boolean('allow_partner_transfer');
        }

        $oldCategory = $product->category instanceof ProductCategory ? $product->category->value : (string) $product->category;
        $oldCondition = $product->condition instanceof ProductCondition ? $product->condition->value : (string) $product->condition;

        if ($oldCategory !== $validated['category'] || $oldCondition !== $validated['condition']) {
            $validated['timeout_at'] = Product::calculateTimeout($validated['condition'], $validated['category'], $expiredAt);
            $validated['timeout_stage1_at'] = Product::calculateTimeoutStage1($validated['condition'], $validated['category'], $expiredAt);
        } elseif ($expiredAt !== null && ($product->timeout_at === null || $expiredAt->lessThan($product->timeout_at))) {
            $validated['timeout_at'] = $expiredAt->copy();
            $remainingMinutes = max(1, (int) now()->diffInMinutes($expiredAt, false));
            $validated['timeout_stage1_at'] = now()->addMinutes((int) round($remainingMinutes * 0.75));
        }

        // Update foto (mendukung multi-foto maupun fallback single-photo)
        unset($validated['photos'], $validated['existing_photos'], $validated['has_photos_payload']);

        if ($request->boolean('has_photos_payload')) {
            $currentAll = $product->all_photos;
            $retained = array_values(array_intersect(
                $request->input('existing_photos', []),
                $currentAll
            ));

            $newFiles = [];
            if ($request->hasFile('photos')) {
                foreach ($request->file('photos') as $file) {
                    if ($file) {
                        $newFiles[] = $file;
                    }
                }
            }
            if ($request->hasFile('photo')) {
                array_unshift($newFiles, $request->file('photo'));
            }

            $totalPhotos = count($retained) + count($newFiles);
            if ($totalPhotos < 1) {
                return back()->withErrors(['photos' => 'Minimal 1 foto produk harus tersedia.'])->withInput();
            }
            if ($totalPhotos > 5) {
                return back()->withErrors(['photos' => 'Maksimal 5 foto per produk.'])->withInput();
            }

            $newStored = [];
            foreach ($newFiles as $file) {
                $newStored[] = $this->imageService->storeOptimized($file, 'products');
            }

            $finalPhotos = array_values(array_merge($retained, $newStored));
            foreach (array_diff($currentAll, $retained) as $removedPath) {
                Storage::disk('public')->delete($removedPath);
            }

            $validated['photo'] = $finalPhotos[0];
            $validated['photos'] = $finalPhotos;
        } elseif ($request->hasFile('photo')) {
            if ($product->photo) {
                Storage::disk('public')->delete($product->photo);
            }
            $newPhoto = $this->imageService->storeOptimized($request->file('photo'), 'products');
            $remainingOthers = array_values(array_filter(
                $product->all_photos,
                fn ($p) => $p !== $product->photo
            ));
            $validated['photo'] = $newPhoto;
            $validated['photos'] = array_values(array_merge([$newPhoto], $remainingOthers));
        } else {
            unset($validated['photo']);
        }

        $product->update($validated);

        return redirect()->route('products.mine')->with('success', 'Produk berhasil diperbarui!');
    }

    /**
     * Hapus produk
     */
    public function destroy(Product $product, Request $request)
    {
        if ($product->user_id !== $request->user()->id) {
            return redirect()->route('products.mine')->with('error', 'Anda tidak memiliki akses.');
        }

        // Hapus seluruh foto produk
        foreach ($product->all_photos as $photoPath) {
            Storage::disk('public')->delete($photoPath);
        }

        $product->delete();

        return redirect()->route('products.mine')->with('success', 'Produk berhasil dihapus.');
    }

    /**
     * Profil publik pengguna / penjual — produk aktif, ulasan, reputasi & dampak lingkungan
     */
    public function sellerProfile(User $user, ImpactAnalyticsService $impactService)
    {
        $products = Product::where('user_id', $user->id)
            ->marketplaceAvailable()
            ->orderBy('created_at', 'desc')
            ->get();

        $activeIds = $products->pluck('id');

        $archivedProducts = Product::where('user_id', $user->id)
            ->whereNotIn('id', $activeIds)
            ->where('status', '!=', ProductStatus::CANCELLED)
            ->orderBy('updated_at', 'desc')
            ->take(12)
            ->get();

        $totalSold = Transaction::where('seller_id', $user->id)
            ->where('status', TransactionStatus::COMPLETED)
            ->count();

        $totalWeight = Transaction::where('transactions.seller_id', $user->id)
            ->where('transactions.status', TransactionStatus::COMPLETED)
            ->join('products', 'transactions.product_id', '=', 'products.id')
            ->sum('products.weight_grams');

        // Ulasan yang diterima pengguna ini
        $reviews = Review::where('reviewee_id', $user->id)
            ->with([
                'reviewer:id,name,profile_photo',
                'transaction:id,product_id',
                'transaction.product:id,title',
            ])
            ->latest()
            ->get()
            ->map(function ($rev) {
                return [
                    'id' => $rev->id,
                    'rating' => $rev->rating,
                    'comment' => $rev->comment,
                    'created_at' => $rev->created_at->locale('id')->translatedFormat('d M Y'),
                    'reviewer' => [
                        'id' => $rev->reviewer?->id,
                        'name' => $rev->reviewer?->name ?? 'Pengguna Replate',
                        'profile_photo' => $rev->reviewer?->profile_photo,
                    ],
                    'product_title' => $rev->transaction?->product?->title,
                ];
            });

        $reviewCount = $reviews->count();
        $averageRating = $reviewCount > 0 ? round($reviews->avg('rating'), 1) : 0;

        $ratingDistribution = [
            5 => $reviews->where('rating', 5)->count(),
            4 => $reviews->where('rating', 4)->count(),
            3 => $reviews->where('rating', 3)->count(),
            2 => $reviews->where('rating', 2)->count(),
            1 => $reviews->where('rating', 1)->count(),
        ];

        // Ambil data lencana & statistik dampak dari ImpactAnalyticsService
        $badgeData = $impactService->getUserBadges($user);

        return Inertia::render('Seller/Profile', [
            'seller' => [
                'id' => $user->id,
                'name' => $user->name,
                'role' => $user->role instanceof \BackedEnum ? $user->role->value : $user->role,
                'profile_photo' => $user->profile_photo,
                'desa' => $user->desa,
                'kecamatan' => $user->kecamatan,
                'address' => $user->address,
                'points' => (int) ($user->points ?? 0),
                'level_title' => $badgeData['user_stats']['level_title'] ?? 'Warga Peduli',
                'created_at' => $user->created_at->locale('id')->translatedFormat('F Y'),
                'is_blacklisted' => (bool) $user->is_blacklisted,
            ],
            'products' => $products,
            'archivedProducts' => $archivedProducts,
            'reviews' => $reviews,
            'ratings' => [
                'average' => $averageRating,
                'count' => $reviewCount,
                'distribution' => $ratingDistribution,
            ],
            'badges' => $badgeData['badges'],
            'totalBadgesUnlocked' => $badgeData['total_unlocked'],
            'impactStats' => $badgeData['user_stats'],
            'stats' => [
                'totalProducts' => $products->count(),
                'totalSold' => $totalSold,
                'totalWeight' => $totalWeight,
                'totalBarter' => $badgeData['user_stats']['barter_count'],
                'totalDonation' => $badgeData['user_stats']['donation_count'],
            ],
        ]);
    }

    /**
     * Estimasi berat otomatis berdasarkan kuantitas dan satuan.
     * Dipanggil di store() dan update() untuk menghindari duplikasi logika.
     */
    protected function estimateWeightGrams(int $rawGrams, int $qty, string $unit): int
    {
        return $this->priceRecommendationService->estimateWeightGrams($rawGrams, $qty, $unit);
    }

    private function formMetadataProps(): array
    {
        $timeoutMinutesMap = [];
        foreach (ProductCategory::cases() as $category) {
            foreach (ProductCondition::cases() as $condition) {
                $timeoutMinutesMap[$category->value][$condition->value] = Product::resolveTimeoutMinutes(
                    $condition->value,
                    $category->value
                );
            }
        }

        return [
            'categoryOptions' => ProductCategory::options(),
            'conditionOptions' => ProductCondition::options(),
            'priceRecommendationConfig' => config('price_recommendations'),
            'timeoutMinutesMap' => $timeoutMinutesMap,
        ];
    }

    private function minimumSellingWeightError(array $data, int $weightGrams): ?string
    {
        if (! in_array($data['transaction_mode'], [
            TransactionMode::SELL->value,
            TransactionMode::SELL_AND_BARTER->value,
        ], true)) {
            return null;
        }

        $category = ProductCategory::tryFrom((string) ($data['category'] ?? ''));
        $minimumWeight = $category?->minimumSellingWeightGrams() ?? 500;

        if ($weightGrams >= $minimumWeight) {
            return null;
        }

        $minimumLabel = number_format($minimumWeight, 0, ',', '.');

        return "Berat total listing yang dijual minimal {$minimumLabel} gram.";
    }

    /**
     * Validasi larangan kata produk dan kesesuaian kategori dengan tag kondisi
     */
    protected function validateTagCompatibility(array $data): ?string
    {
        $title = strtolower($data['title'] ?? '');
        $desc = strtolower($data['description'] ?? '');
        $content = $title . ' ' . $desc;
        $category = $data['category'] instanceof ProductCategory
            ? $data['category']->value
            : (string) ($data['category'] ?? '');
        $condition = $data['condition'] instanceof ProductCondition
            ? $data['condition']->value
            : (string) ($data['condition'] ?? '');

        if ($category === ProductCategory::SISA_ORGANIK->value && $condition !== ProductCondition::LAYAK_PAKAN_KOMPOS->value) {
            return "Sisa organik wajib menggunakan kondisi 'Pakan Hewan atau Kompos — Tidak untuk Manusia'.";
        }

        // Kata-kata non-pangan (khusus pupuk, kompos, maggot, kotoran, bangkai)
        // sama sekali dilarang di "layak_konsumsi" dan "layak_olah"
        $nonFoodKeywords = ['pupuk', 'kompos', 'kotoran', 'maggot', 'bangkai'];
        foreach ($nonFoodKeywords as $kw) {
            if (preg_match('/\b' . preg_quote($kw, '/') . '\b/i', $content)) {
                if (in_array($condition, [ProductCondition::LAYAK_KONSUMSI->value, ProductCondition::LAYAK_OLAH->value])) {
                    return "Produk terdeteksi mengandung '{$kw}' yang bukan untuk konsumsi manusia. Gunakan kondisi 'Pakan Hewan atau Kompos — Tidak untuk Manusia'.";
                }
            }
        }

        // Kata limbah / sampah / pakan ternak dilarang di "layak_konsumsi"
        $wasteKeywords = ['limbah', 'sampah', 'pakan ternak', 'pakan lele', 'pakan ayam'];
        foreach ($wasteKeywords as $kw) {
            if (preg_match('/\b' . preg_quote($kw, '/') . '\b/i', $content)) {
                if ($condition === ProductCondition::LAYAK_KONSUMSI->value) {
                    return "Produk dengan indikasi '{$kw}' tidak boleh ditandai 'Layak Konsumsi Langsung'. Gunakan kondisi 'Pakan Hewan atau Kompos — Tidak untuk Manusia'.";
                }
            }
        }

        return null;
    }
}