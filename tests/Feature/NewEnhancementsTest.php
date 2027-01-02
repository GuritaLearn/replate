<?php

namespace Tests\Feature;

use App\Enums\ProductCategory;
use App\Enums\ProductCondition;
use App\Enums\ProductStatus;
use App\Enums\TransactionMode;
use App\Enums\TransactionStatus;
use App\Enums\TransactionType;
use App\Enums\UserRole;
use App\Models\PointHistory;
use App\Models\Product;
use App\Models\Transaction;
use App\Models\User;
use App\Services\ImageService;
use App\Services\ImpactAnalyticsService;
use App\Services\TransactionService;
use Illuminate\Support\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class NewEnhancementsTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Test Laporan ESG & CSR dapat diakses secara publik dan menghasilkan metrik yang valid
     */
    public function test_esg_report_page_can_be_rendered(): void
    {
        $response = $this->get(route('impact.report'));
        $response->assertStatus(200);

        $impactService = app(ImpactAnalyticsService::class);
        $esgData = $impactService->getEsgReport('all');

        $this->assertArrayHasKey('metrics', $esgData);
        $this->assertArrayHasKey('standards', $esgData);
        $this->assertArrayHasKey('co2_avoided_kg', $esgData['metrics']);
        $this->assertArrayHasKey('methane_avoided_kg', $esgData['metrics']);
    }

    public function test_esg_report_applies_period_to_all_transaction_metrics_and_excludes_feed_from_meals(): void
    {
        $this->travelTo(Carbon::parse('2026-12-07 12:00:00'));

        $seller = User::factory()->create();
        $buyer = User::factory()->create();
        $humanFood = Product::factory()->create([
            'user_id' => $seller->id,
            'condition' => ProductCondition::LAYAK_KONSUMSI,
            'quantity' => 3,
            'weight_grams' => 2100,
        ]);
        $feed = Product::factory()->create([
            'user_id' => $seller->id,
            'condition' => ProductCondition::LAYAK_PAKAN_KOMPOS,
            'quantity' => 1,
            'weight_grams' => 1400,
        ]);

        $createCompletedTransaction = function (Product $product, string $completedAt, int $price) use ($seller, $buyer): void {
            Transaction::create([
                'product_id' => $product->id,
                'buyer_id' => $buyer->id,
                'seller_id' => $seller->id,
                'type' => TransactionType::SALE,
                'status' => TransactionStatus::COMPLETED,
                'quantity' => 1,
                'price' => $price,
                'completed_at' => Carbon::parse($completedAt),
            ]);
        };

        $createCompletedTransaction($humanFood, '2026-12-05 10:00:00', 10000);
        $createCompletedTransaction($humanFood, '2026-11-30 10:00:00', 30000);
        $createCompletedTransaction($feed, '2026-12-06 10:00:00', 5000);

        $service = app(ImpactAnalyticsService::class);
        $month = $service->getEsgReport('month')['metrics'];
        $year = $service->getEsgReport('year')['metrics'];

        $this->assertEquals(2.1, $month['total_food_rescued_kg']);
        $this->assertEquals(0.7, $month['human_consumption_kg']);
        $this->assertEquals(1.4, $month['compost_feed_kg']);
        $this->assertSame(2, $month['meals_distributed']);
        $this->assertSame(15000, $month['economic_circular_value']);
        $this->assertSame(0, $month['transactions_missing_weight_snapshot']);

        $this->assertEquals(2.8, $year['total_food_rescued_kg']);
        $this->assertEquals(1.4, $year['human_consumption_kg']);
        $this->assertEquals(1.4, $year['compost_feed_kg']);
        $this->assertSame(4, $year['meals_distributed']);
        $this->assertSame(45000, $year['economic_circular_value']);
    }

    public function test_partner_transfer_of_edible_food_is_counted_as_compost_feed_not_human_consumption(): void
    {
        $seller = User::factory()->create();
        $partner = User::factory()->create(['role' => UserRole::PARTNER]);

        $edibleExpired = Product::factory()->create([
            'user_id' => $seller->id,
            'condition' => ProductCondition::LAYAK_KONSUMSI,
            'quantity' => 1,
            'weight_grams' => 2000,
        ]);

        Transaction::create([
            'product_id' => $edibleExpired->id,
            'buyer_id' => $partner->id,
            'seller_id' => $seller->id,
            'partner_id' => $partner->id,
            'type' => TransactionType::PARTNER_TRANSFER,
            'status' => TransactionStatus::COMPLETED,
            'quantity' => 1,
            'weight_grams' => 2000,
            'completed_at' => now(),
        ]);

        $service = app(ImpactAnalyticsService::class);
        $global = $service->getGlobalImpact();
        $report = $service->getEsgReport('all');

        $this->assertEquals(2.0, $global['total_weight_kg']);
        $this->assertSame(0, $global['total_meals_saved']);
        $this->assertEquals(0.0, $report['metrics']['human_consumption_kg']);
        $this->assertEquals(2.0, $report['metrics']['compost_feed_kg']);
        $this->assertStringContainsString('WIB', $report['generated_at']);
    }

    public function test_impact_uses_transaction_weight_snapshots_after_product_weight_changes(): void
    {
        $seller = User::factory()->create();
        $buyer = User::factory()->create();
        $product = Product::factory()->create([
            'user_id' => $seller->id,
            'quantity' => 3,
            'weight_grams' => 3000,
        ]);

        $transactions = [];
        foreach ([2, 1] as $quantity) {
            $transactions[] = Transaction::create([
                'product_id' => $product->id,
                'buyer_id' => $buyer->id,
                'seller_id' => $seller->id,
                'type' => TransactionType::SALE,
                'status' => TransactionStatus::CONFIRMED,
                'quantity' => $quantity,
            ]);
        }

        $transactionService = app(TransactionService::class);
        foreach ($transactions as $transaction) {
            $transactionService->completeTransaction($transaction);
        }

        $impact = app(ImpactAnalyticsService::class)->getGlobalImpact();

        $this->assertEquals(3.0, $impact['total_weight_kg']);
        $this->assertEquals(3.0, $impact['villages'][0]['weight_kg']);
        $this->assertSame(2000, $transactions[0]->fresh()->weight_grams);
        $this->assertSame(1000, $transactions[1]->fresh()->weight_grams);
    }

    public function test_legacy_transactions_without_weight_snapshots_are_excluded_and_reported(): void
    {
        $seller = User::factory()->create();
        $buyer = User::factory()->create();
        $product = Product::factory()->create(['user_id' => $seller->id]);
        $transaction = Transaction::create([
            'product_id' => $product->id,
            'buyer_id' => $buyer->id,
            'seller_id' => $seller->id,
            'type' => TransactionType::SALE,
            'status' => TransactionStatus::COMPLETED,
        ]);
        DB::table('transactions')->where('id', $transaction->id)->update(['weight_grams' => null]);

        $report = app(ImpactAnalyticsService::class)->getEsgReport();

        $this->assertSame(0.0, $report['metrics']['total_food_rescued_kg']);
        $this->assertSame(1, $report['metrics']['transactions_missing_weight_snapshot']);
    }

    public function test_global_impact_keeps_same_named_villages_separate_by_district(): void
    {
        $seller = User::factory()->create();
        $buyer = User::factory()->create();

        foreach (['Wongsorejo', 'Blimbingsari'] as $kecamatan) {
            $product = Product::factory()->create([
                'user_id' => $seller->id,
                'desa' => 'Watukebo',
                'kecamatan' => $kecamatan,
            ]);

            Transaction::create([
                'product_id' => $product->id,
                'buyer_id' => $buyer->id,
                'seller_id' => $seller->id,
                'type' => TransactionType::SALE,
                'status' => TransactionStatus::COMPLETED,
            ]);
        }

        $villages = app(ImpactAnalyticsService::class)->getGlobalImpact()['villages'];

        $this->assertCount(2, $villages);
        $this->assertEqualsCanonicalizing(
            ['Wongsorejo', 'Blimbingsari'],
            array_column($villages, 'kecamatan')
        );
    }

    /**
     * Test batas klaim donasi harian maksimal 2 klaim per pengguna per hari
     */
    public function test_daily_donation_claim_limit_blocks_third_claim(): void
    {
        $donor = User::factory()->create(['role' => UserRole::USER, 'desa' => 'Bajulmati', 'kecamatan' => 'Wongsorejo']);
        $claimant = User::factory()->create(['role' => UserRole::USER, 'desa' => 'Bajulmati', 'kecamatan' => 'Wongsorejo']);

        $products = [];
        for ($i = 0; $i < 3; $i++) {
            $products[] = Product::factory()->create([
                'user_id' => $donor->id,
                'transaction_mode' => TransactionMode::DONATE,
                'status' => ProductStatus::ACTIVE,
                'quantity' => 5,
                'desa' => 'Bajulmati',
                'kecamatan' => 'Wongsorejo',
            ]);
        }

        $this->actingAs($claimant)->post("/products/{$products[0]->id}/claim-donation", ['quantity' => 1])
            ->assertRedirect();
        $this->actingAs($claimant)->post("/products/{$products[1]->id}/claim-donation", ['quantity' => 1])
            ->assertRedirect();

        $third = $this->actingAs($claimant)->post("/products/{$products[2]->id}/claim-donation", ['quantity' => 1]);
        $third->assertSessionHas('error');

        $this->assertEquals(
            2,
            Transaction::where('buyer_id', $claimant->id)->where('type', TransactionType::DONATION)->count()
        );
    }

    /**
     * Test pemisahan katalog marketplace (Pangan Konsumsi vs Pakan & Kompos) dan data reputasi penjual
     */
    public function test_marketplace_separates_konsumsi_and_pakan_kompos_scopes_and_includes_seller_reputation(): void
    {
        $seller = User::factory()->create([
            'role' => UserRole::VERIFIED_SELLER,
            'points' => 45,
            'desa' => 'Bajulmati',
            'kecamatan' => 'Wongsorejo',
        ]);

        $foodProduct = Product::factory()->create([
            'user_id' => $seller->id,
            'title' => 'Keripik Pisang Kepok UMKM',
            'category' => ProductCategory::OLAHAN_UMKM,
            'condition' => ProductCondition::LAYAK_KONSUMSI,
            'desa' => 'Bajulmati',
            'kecamatan' => 'Wongsorejo',
            'status' => ProductStatus::ACTIVE,
        ]);

        $compostProduct = Product::factory()->create([
            'user_id' => $seller->id,
            'title' => 'Kulit Pisang Bahan Kompos',
            'category' => ProductCategory::SISA_ORGANIK,
            'condition' => ProductCondition::LAYAK_PAKAN_KOMPOS,
            'desa' => 'Bajulmati',
            'kecamatan' => 'Wongsorejo',
            'status' => ProductStatus::ACTIVE,
        ]);

        $this->actingAs($seller)
            ->get('/marketplace')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Marketplace/Index')
                ->where('filters.scope', 'konsumsi')
                ->where('scopeCounts.konsumsi', 1)
                ->where('scopeCounts.pakan_kompos', 1)
                ->has('products.data', 1)
                ->where('products.data.0.id', $foodProduct->id)
                ->where('products.data.0.seller_reputation.points', 45)
            );

        $this->actingAs($seller)
            ->get('/marketplace?scope=pakan_kompos')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Marketplace/Index')
                ->where('filters.scope', 'pakan_kompos')
                ->has('products.data', 1)
                ->where('products.data.0.id', $compostProduct->id)
            );
    }

    /**
     * Test halaman RePoin menampilkan reputasi tanpa endpoint penukaran sembako
     */
    public function test_points_page_displays_reputation_without_redeem_endpoint(): void
    {
        $user = User::factory()->create([
            'role' => UserRole::USER,
            'points' => 30,
        ]);

        $this->actingAs($user)
            ->get(route('points.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Points/Index')
                ->where('points', 30)
                ->missing('rewards')
            );

        $this->actingAs($user)
            ->post('/points/redeem', ['reward_id' => 'rice_25kg'])
            ->assertStatus(404);
    }

    /**
     * Test ImageService menyimpan dan mengoptimasi file gambar
     */
    public function test_image_service_stores_file_successfully(): void
    {
        Storage::fake('public');
        $imageService = new ImageService();

        $file = UploadedFile::fake()->image('test_product.jpg', 600, 600);
        $path = $imageService->storeOptimized($file, 'products');

        $this->assertNotNull($path);
        Storage::disk('public')->assertExists($path);
    }

    /**
     * Test Transaksi Beli dengan atomic lock dan kalkulasi total
     */
    public function test_buy_product_creates_transaction_atomically(): void
    {
        $seller = User::factory()->create(['role' => UserRole::USER, 'desa' => 'Tukangkayu', 'kecamatan' => 'Banyuwangi']);
        $buyer = User::factory()->create(['role' => UserRole::USER, 'desa' => 'Tukangkayu', 'kecamatan' => 'Banyuwangi']);

        $product = Product::create([
            'user_id' => $seller->id,
            'title' => 'Sayur Kangkung Segar',
            'description' => 'Sisa panen kebun',
            'photo' => 'products/kangkung.jpg',
            'category' => ProductCategory::SAYUR_BUAH,
            'condition' => ProductCondition::LAYAK_KONSUMSI,
            'quantity' => 5,
            'unit' => 'ikat',
            'weight_grams' => 1500,
            'transaction_mode' => TransactionMode::SELL,
            'price' => 5000,
            'desa' => 'Tukangkayu',
            'kecamatan' => 'Banyuwangi',
            'pickup_type' => \App\Enums\PickupType::RUMAH,
            'status' => ProductStatus::ACTIVE,
            'timeout_at' => now()->addDays(2),
        ]);

        $response = $this->actingAs($buyer)->post(route('transactions.buy', $product), [
            'quantity' => 2,
        ]);

        $response->assertRedirect();

        $this->assertDatabaseHas('transactions', [
            'product_id' => $product->id,
            'buyer_id' => $buyer->id,
            'seller_id' => $seller->id,
            'price' => 10000,
            'quantity' => 2,
            'status' => TransactionStatus::PENDING,
        ]);
    }
}
