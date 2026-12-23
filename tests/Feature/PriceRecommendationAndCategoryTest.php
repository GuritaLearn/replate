<?php

namespace Tests\Feature;

use App\Enums\PickupType;
use App\Enums\ProductCategory;
use App\Enums\ProductCondition;
use App\Enums\TransactionMode;
use App\Enums\UserRole;
use App\Models\Product;
use App\Models\User;
use App\Services\PriceRecommendationService;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PriceRecommendationAndCategoryTest extends TestCase
{
    use RefreshDatabase;

    public function test_create_and_edit_pages_receive_category_condition_and_pricing_metadata(): void
    {
        $user = User::factory()->create([
            'desa' => 'Tukangkayu',
            'kecamatan' => 'Banyuwangi',
        ]);

        $this->actingAs($user)
            ->get(route('products.create'))
            ->assertInertia(fn ($page) => $page
                ->component('Marketplace/Create')
                ->has('categoryOptions', 9)
                ->has('conditionOptions', 3)
                ->has('priceRecommendationConfig.categories')
                ->has('timeoutMinutesMap.siap_santap')
            );

        $product = Product::factory()->create([
            'user_id' => $user->id,
            'category' => ProductCategory::SAYUR,
        ]);

        $this->actingAs($user)
            ->get(route('products.edit', $product))
            ->assertInertia(fn ($page) => $page
                ->component('Marketplace/Edit')
                ->has('categoryOptions', 9)
                ->has('conditionOptions', 3)
                ->has('priceRecommendationConfig.categories')
            );
    }

    public function test_sisa_organik_category_requires_layak_pakan_kompos_condition(): void
    {
        Storage::fake('public');
        $user = User::factory()->create([
            'desa' => 'Tukangkayu',
            'kecamatan' => 'Banyuwangi',
        ]);

        $this->actingAs($user)
            ->post('/products', [
                'title' => 'Kulit Pisang & Ampas Kopi',
                'description' => 'Sisa organik dapur untuk pakan atau kompos.',
                'photo' => UploadedFile::fake()->image('organik.jpg'),
                'category' => ProductCategory::SISA_ORGANIK->value,
                'condition' => ProductCondition::LAYAK_KONSUMSI->value,
                'weight_grams' => 1000,
                'quantity' => 1,
                'unit' => 'kg',
                'transaction_mode' => TransactionMode::DONATE->value,
                'pickup_type' => PickupType::RUMAH->value,
            ])
            ->assertSessionHasErrors('condition');

        $this->actingAs($user)
            ->post('/products', [
                'title' => 'Kulit Pisang & Ampas Kopi',
                'description' => 'Sisa organik dapur untuk pakan atau kompos.',
                'photo' => UploadedFile::fake()->image('organik.jpg'),
                'category' => ProductCategory::SISA_ORGANIK->value,
                'condition' => ProductCondition::LAYAK_PAKAN_KOMPOS->value,
                'weight_grams' => 1000,
                'quantity' => 1,
                'unit' => 'kg',
                'transaction_mode' => TransactionMode::DONATE->value,
                'pickup_type' => PickupType::RUMAH->value,
            ])
            ->assertRedirect(route('marketplace'))
            ->assertSessionHas('success', 'Produk berhasil diunggah!');
    }

    public function test_regular_user_can_upload_siap_santap_and_roti_kue_but_not_olahan_umkm(): void
    {
        Storage::fake('public');
        $user = User::factory()->create([
            'role' => UserRole::USER,
            'desa' => 'Tukangkayu',
            'kecamatan' => 'Banyuwangi',
        ]);

        foreach ([ProductCategory::SIAP_SANTAP, ProductCategory::ROTI_KUE] as $category) {
            $this->actingAs($user)
                ->post('/products', [
                    'title' => 'Surplus ' . $category->label(),
                    'description' => 'Masih layak konsumsi hari ini.',
                    'photo' => UploadedFile::fake()->image('item.jpg'),
                    'category' => $category->value,
                    'condition' => ProductCondition::LAYAK_KONSUMSI->value,
                    'weight_grams' => 600,
                    'quantity' => 2,
                    'unit' => 'porsi',
                    'transaction_mode' => TransactionMode::SELL->value,
                    'price' => 5000,
                    'pickup_type' => PickupType::RUMAH->value,
                ])
                ->assertSessionHasNoErrors()
                ->assertRedirect(route('marketplace'));
        }

        $this->actingAs($user)
            ->post('/products', [
                'title' => 'Keripik Pisang UMKM',
                'description' => 'Olahan awetan kemasan.',
                'photo' => UploadedFile::fake()->image('umkm.jpg'),
                'category' => ProductCategory::OLAHAN_UMKM->value,
                'condition' => ProductCondition::LAYAK_KONSUMSI->value,
                'weight_grams' => 1000,
                'quantity' => 2,
                'unit' => 'bungkus',
                'transaction_mode' => TransactionMode::SELL->value,
                'price' => 10000,
                'pickup_type' => PickupType::RUMAH->value,
            ])
            ->assertSessionHasErrors('category');
    }

    public function test_price_recommendation_service_adjusts_by_category_condition_and_unit_weight(): void
    {
        $service = app(PriceRecommendationService::class);

        $this->assertSame(500, $service->estimateWeightGrams(0, 500, 'gram'));

        $sayurSiap = $service->recommendUnitPrice(
            ProductCategory::SAYUR->value,
            ProductCondition::LAYAK_KONSUMSI->value,
            1,
            'kg'
        );
        $sayurOlah = $service->recommendUnitPrice(
            ProductCategory::SAYUR->value,
            ProductCondition::LAYAK_OLAH->value,
            1,
            'kg'
        );
        $siapSantapPorsi = $service->recommendUnitPrice(
            ProductCategory::SIAP_SANTAP->value,
            ProductCondition::LAYAK_KONSUMSI->value,
            1,
            'porsi'
        );
        $organik = $service->recommendUnitPrice(
            ProductCategory::SISA_ORGANIK->value,
            ProductCondition::LAYAK_PAKAN_KOMPOS->value,
            1,
            'kg'
        );

        $this->assertSame(3000, $sayurSiap['min_unit_price']);
        $this->assertSame(7000, $sayurSiap['max_unit_price']);
        $this->assertLessThan($sayurSiap['max_unit_price'], $sayurOlah['max_unit_price']);
        $this->assertSame(350, $siapSantapPorsi['unit_weight_grams']);
        $this->assertSame(3500, $siapSantapPorsi['min_unit_price']);
        $this->assertSame(7000, $siapSantapPorsi['max_unit_price']);
        $this->assertTrue($organik['prefer_donation']);
        $this->assertSame(0, $organik['suggested_unit_price']);

        $this->assertNull($service->evaluatePriceFairness(
            6000,
            ProductCategory::SAYUR->value,
            ProductCondition::LAYAK_KONSUMSI->value,
            1,
            'kg'
        ));

        $warning = $service->evaluatePriceFairness(
            20000,
            ProductCategory::SAYUR->value,
            ProductCondition::LAYAK_KONSUMSI->value,
            1,
            'kg'
        );
        $this->assertNotNull($warning);
        $this->assertSame('above_recommended', $warning['status']);
    }

    public function test_siap_santap_gets_4_hour_timeout_and_expired_at_caps_longer_categories(): void
    {
        $this->travelTo(Carbon::parse('2026-12-22 10:00:00'));
        Storage::fake('public');

        $user = User::factory()->create([
            'desa' => 'Tukangkayu',
            'kecamatan' => 'Banyuwangi',
        ]);

        // 1. Nasi Kotak (siap_santap) harus mendapat timeout 4 jam & stage 1 di 3 jam
        $this->actingAs($user)
            ->post('/products', [
                'title' => 'Nasi Kotak Acara',
                'description' => 'Sisa acara kantor, baru matang.',
                'photo' => UploadedFile::fake()->image('nasikotak.jpg'),
                'category' => ProductCategory::SIAP_SANTAP->value,
                'condition' => ProductCondition::LAYAK_KONSUMSI->value,
                'weight_grams' => 800,
                'quantity' => 2,
                'unit' => 'kotak',
                'transaction_mode' => TransactionMode::SELL->value,
                'price' => 6000,
                'pickup_type' => PickupType::RUMAH->value,
            ])
            ->assertSessionHasNoErrors();

        $nasiKotak = Product::where('title', 'Nasi Kotak Acara')->firstOrFail();
        $this->assertSame('2026-12-22 14:00:00', $nasiKotak->timeout_at->format('Y-m-d H:i:s'));
        $this->assertSame('2026-12-22 13:00:00', $nasiKotak->timeout_stage1_at->format('Y-m-d H:i:s'));

        // 2. Roti dengan expired_at 8 jam lagi membatasi timeout default 24 jam menjadi 8 jam
        $this->actingAs($user)
            ->post('/products', [
                'title' => 'Roti Tawar Bakery',
                'description' => 'Best before sore ini.',
                'photo' => UploadedFile::fake()->image('roti.jpg'),
                'category' => ProductCategory::ROTI_KUE->value,
                'condition' => ProductCondition::LAYAK_KONSUMSI->value,
                'weight_grams' => 600,
                'quantity' => 2,
                'unit' => 'bungkus',
                'transaction_mode' => TransactionMode::SELL->value,
                'price' => 5000,
                'expired_at' => '2026-12-22 18:00:00',
                'pickup_type' => PickupType::RUMAH->value,
            ])
            ->assertSessionHasNoErrors();

        $roti = Product::where('title', 'Roti Tawar Bakery')->firstOrFail();
        $this->assertSame('2026-12-22 18:00:00', $roti->expired_at->format('Y-m-d H:i:s'));
        $this->assertSame('2026-12-22 18:00:00', $roti->timeout_at->format('Y-m-d H:i:s'));
        $this->assertSame('2026-12-22 16:00:00', $roti->timeout_stage1_at->format('Y-m-d H:i:s'));

        // 3. expired_at yang sudah lewat ditolak validasi
        $this->actingAs($user)
            ->post('/products', [
                'title' => 'Roti Sudah Expired',
                'description' => 'Sudah lewat batas.',
                'photo' => UploadedFile::fake()->image('expired.jpg'),
                'category' => ProductCategory::ROTI_KUE->value,
                'condition' => ProductCondition::LAYAK_KONSUMSI->value,
                'weight_grams' => 600,
                'quantity' => 2,
                'unit' => 'bungkus',
                'transaction_mode' => TransactionMode::SELL->value,
                'price' => 5000,
                'expired_at' => '2026-12-22 09:00:00',
                'pickup_type' => PickupType::RUMAH->value,
            ])
            ->assertSessionHasErrors('expired_at');
    }
}
