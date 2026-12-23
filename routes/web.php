<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\TransactionController;
use App\Http\Controllers\BarterOfferController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\SellerVerificationController;
use App\Http\Controllers\MessageController;
use App\Http\Controllers\ReviewController;
use App\Http\Controllers\ImpactController;
use App\Enums\ProductStatus;
use App\Models\Product;
use App\Services\ImpactAnalyticsService;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// ============ LANDING PAGE & HALAMAN PUBLIK ============
Route::get('/', function (ImpactAnalyticsService $impactService) {
    $featuredProducts = Product::with('user')
        ->where('quantity', '>', 0)
        ->where(function ($query) {
            $query->where(function ($query) {
                $query->whereIn('status', [
                    ProductStatus::ACTIVE,
                    ProductStatus::TIMEOUT_STAGE_1,
                ])->where(function ($query) {
                    $query->where('timer_paused', true)
                        ->orWhereNull('timeout_at')
                        ->orWhere('timeout_at', '>', now());
                });
            })->orWhere(function ($query) {
                $query->where('status', ProductStatus::TIMEOUT_STAGE_2)
                    ->where(function ($query) {
                        $query->where('timer_paused', true)
                            ->orWhere('timeout_at', '>', now()->subHours(24));
                    });
            });
        })
        ->latest()
        ->take(4)
        ->get();

    return Inertia::render('Welcome', [
        'impact' => $impactService->getGlobalImpact(),
        'featuredProducts' => $featuredProducts,
    ]);
})->name('home');

Route::get('/marketplace', [ProductController::class, 'index'])->name('marketplace');
Route::get('/products/{product}', [ProductController::class, 'show'])->name('products.show')->whereNumber('product');

// Profil publik pengguna — gunakan /user/{id} sebagai URL kanonik
// /seller/{id} di-redirect ke /user/{id} agar tidak ada duplikasi konten
Route::get('/user/{user}', [ProductController::class, 'sellerProfile'])->name('user.profile')->whereNumber('user');
Route::redirect('/seller/{user}', '/user/{user}')->whereNumber('user');

Route::get('/impact', [ImpactController::class, 'index'])->name('impact');
Route::get('/impact/report', [ImpactController::class, 'report'])->name('impact.report');

Route::get('/faq', function () {
    return Inertia::render('FAQ');
})->name('faq');

Route::get('/terms', function () {
    return Inertia::render('Terms');
})->name('terms');

// ============ DASHBOARD (SEMUA USER LOGIN) ============
// Pindah ke dalam group auth agar konsisten
Route::middleware('auth')->group(function () {

    // Dashboard
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    // Profile (bawaan Breeze)
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
    
    // Pengajuan penjual olahan
    Route::get('/seller/apply', [SellerVerificationController::class, 'create'])->name('seller.apply');
    Route::post('/seller/apply', [SellerVerificationController::class, 'store'])->name('seller.store');

    // Marketplace (Aksi Pengguna Login)
    Route::get('/products/create', [ProductController::class, 'create'])->name('products.create');
    Route::post('/products', [ProductController::class, 'store'])->name('products.store');

    // Produk Saya
    Route::get('/my-products', [ProductController::class, 'myProducts'])->name('products.mine');
    Route::get('/products/{product}/edit', [ProductController::class, 'edit'])->name('products.edit');
    Route::put('/products/{product}', [ProductController::class, 'update'])->name('products.update');
    Route::delete('/products/{product}', [ProductController::class, 'destroy'])->name('products.destroy');

    // Transaksi
    Route::post('/products/{product}/buy', [TransactionController::class, 'buy'])->name('transactions.buy');
    Route::post('/products/{product}/claim-donation', [TransactionController::class, 'claimDonation'])->name('transactions.claimDonation');
    Route::get('/transactions', [TransactionController::class, 'index'])->name('transactions.index');
    Route::get('/transactions/{transaction}', [TransactionController::class, 'show'])->name('transactions.show');
    Route::patch('/transactions/{transaction}/confirm', [TransactionController::class, 'confirm'])->name('transactions.confirm');
    Route::patch('/transactions/{transaction}/mark-dropped-off', [TransactionController::class, 'markDroppedOff'])->name('transactions.markDroppedOff');
    Route::patch('/transactions/{transaction}/drop-point-expired', [TransactionController::class, 'dropPointExpired'])->name('transactions.dropPointExpired');
    Route::patch('/transactions/{transaction}/accept-donation', [TransactionController::class, 'acceptDonation'])->name('transactions.acceptDonation');
    Route::patch('/transactions/{transaction}/reject-donation', [TransactionController::class, 'rejectDonation'])->name('transactions.rejectDonation');
    Route::match(['patch', 'post'], '/transactions/{transaction}/complete', [TransactionController::class, 'complete'])->name('transactions.complete');
    Route::patch('/transactions/{transaction}/cancel', [TransactionController::class, 'cancel'])->name('transactions.cancel');
    Route::patch('/transactions/{transaction}/dispute', [TransactionController::class, 'dispute'])->name('transactions.dispute');
    Route::post('/transactions/{transaction}/proof-photo', [TransactionController::class, 'uploadProofPhoto'])->name('transactions.uploadProof');
    Route::post('/transactions/{transaction}/review', [ReviewController::class, 'store'])->name('transactions.review');

    // Barter
    Route::get('/barter', [BarterOfferController::class, 'index'])->name('barter.index');
    Route::get('/products/{product}/barter', [BarterOfferController::class, 'create'])->name('barter.create');
    Route::post('/products/{product}/barter', [BarterOfferController::class, 'store'])->name('barter.store');
    Route::patch('/barter/{offer}/accept', [BarterOfferController::class, 'accept'])->name('barter.accept');
    Route::patch('/barter/{offer}/reject', [BarterOfferController::class, 'reject'])->name('barter.reject');

    // Report & Banding (Path Khusus)
    Route::post('/products/{product}/report', [ReportController::class, 'store'])->name('reports.store');
    Route::post('/users/{user}/report', [ReportController::class, 'storeUserReport'])->name('reports.user.store');
    Route::get('/reports/{report}', [ReportController::class, 'show'])->name('reports.show');
    Route::get('/reports/{report}/media/{collection}/{index}', [ReportController::class, 'media'])
        ->where(['collection' => 'evidence|appeal', 'index' => '[0-3]'])
        ->name('reports.media');
    Route::post('/reports/{report}/appeal', [ReportController::class, 'submitAppeal'])->name('reports.appeal');
    
    // Notifikasi
    Route::get('/notifications', [NotificationController::class, 'index'])->name('notifications.index');

    Route::get('/points', [App\Http\Controllers\PointController::class, 'index'])->name('points.index');
    Route::post('/points/redeem', [App\Http\Controllers\PointController::class, 'redeem'])->name('points.redeem');

    // Chat
    Route::get('/chat', [MessageController::class, 'index'])->name('chat.index');
    Route::get('/chat/{partner}/{product?}', [MessageController::class, 'show'])->name('chat.show');
    Route::post('/chat/{partner}', [MessageController::class, 'store'])->name('chat.store');
    Route::get('/products/{product}/chat', [MessageController::class, 'startFromProduct'])->name('chat.start');
});

// ============ ADMIN ONLY ============
Route::middleware(['auth', 'role:admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/dashboard', [AdminController::class, 'dashboard'])->name('dashboard');
    Route::get('/transactions', [AdminController::class, 'transactions'])->name('transactions');
    Route::get('/verifications', [AdminController::class, 'verifications'])->name('verifications');
    Route::patch('/verifications/{verification}/approve', [AdminController::class, 'approveVerification'])->name('verifications.approve');
    Route::patch('/verifications/{verification}/reject', [AdminController::class, 'rejectVerification'])->name('verifications.reject');
    Route::get('/reports', [AdminController::class, 'reports'])->name('reports');
    Route::patch('/reports/{report}/review', [AdminController::class, 'reviewReport'])->name('reports.review');
    Route::patch('/reports/{report}/blacklist', [AdminController::class, 'blacklistReportUser'])->name('reports.blacklist');
    Route::patch('/reports/{report}/dismiss', [AdminController::class, 'dismissReport'])->name('reports.dismiss');
    Route::patch('/reports/{report}/appeal/approve', [AdminController::class, 'approveAppeal'])->name('reports.appeal.approve');
    Route::patch('/reports/{report}/appeal/reject', [AdminController::class, 'rejectAppeal'])->name('reports.appeal.reject');
    Route::get('/partners', [AdminController::class, 'partners'])->name('partners');
    Route::post('/partners', [AdminController::class, 'storePartner'])->name('partners.store');
    Route::patch('/partners/{profile}/toggle', [AdminController::class, 'togglePartner'])->name('partners.toggle');
    Route::get('/users', [AdminController::class, 'users'])->name('users');
    Route::patch('/users/{user}/toggle-blacklist', [AdminController::class, 'toggleBlacklist'])->name('users.toggleBlacklist');
    Route::get('/redeem', [AdminController::class, 'redeemPage'])->name('redeem');
    Route::get('/redeem/search', [AdminController::class, 'redeemSearch'])->name('redeem.search');
    Route::post('/redeem/process', [AdminController::class, 'redeemProcess'])->name('redeem.process');
});

// ============ PARTNER ONLY ============
Route::middleware(['auth', 'role:partner'])->prefix('partner')->name('partner.')->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'partner'])->name('dashboard');
    Route::get('/history', [DashboardController::class, 'partnerHistory'])->name('history');
    Route::patch('/transactions/{transaction}/confirm', [TransactionController::class, 'partnerConfirm'])->name('confirm');
});

// ============ Test Notifications ============
Route::get('/toast-test', function () {
    return redirect('/')->with('success', 'Toast berhasil muncul!');
});

require __DIR__.'/auth.php';