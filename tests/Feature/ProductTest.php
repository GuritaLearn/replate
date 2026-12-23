<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Product;
use App\Enums\ProductCategory;
use App\Enums\ProductCondition;
use App\Enums\TransactionMode;
use App\Enums\PickupType;
use App\Enums\ProductStatus;
use App\Enums\UserRole;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ProductTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_without_location_is_redirected_to_profile_on_product_upload(): void
    {
        $user = User::factory()->create([
            'desa' => null,
            'kecamatan' => null,
        ]);

        $response = $this->actingAs($user)->post('/products', [
            'title' => 'Makanan Sisa Pesta',
        ]);

        $response->assertRedirect(route('profile.edit'));
        $response->assertSessionHas('error', 'Lengkapi lokasi (desa & kecamatan) di profil Anda sebelum upload produk.');
    }

    public function test_user_with_location_can_upload_product(): void
    {
        Storage::fake('public');

        $user = User::factory()->create([
            'desa' => 'Tukangkayu',
            'kecamatan' => 'Banyuwangi',
        ]);

        // Cek category enum
        $category = ProductCategory::cases()[0]->value; // Get any valid enum value
        $condition = ProductCondition::cases()[0]->value;
        $mode = TransactionMode::cases()[0]->value;
        $pickupType = PickupType::cases()[0]->value;

        $response = $this->actingAs($user)->post('/products', [
            'title' => 'Nasi Goreng Spesial',
            'description' => 'Masih bagus, sisa katering tadi siang.',
            'photo' => UploadedFile::fake()->image('nasigoreng.jpg'),
            'category' => $category,
            'condition' => $condition,
            'weight_grams' => 1000,
            'quantity' => 2,
            'unit' => 'pcs',
            'transaction_mode' => $mode,
            'price' => 15000,
            'pickup_address' => 'Kelurahan Tukangkayu, Kecamatan Banyuwangi',
            'pickup_type' => $pickupType,
        ]);

        $response->assertRedirect(route('marketplace'));
        $response->assertSessionHas('success', 'Produk berhasil diunggah!');

        $this->assertDatabaseHas('products', [
            'title' => 'Nasi Goreng Spesial',
            'user_id' => $user->id,
            'desa' => 'Tukangkayu',
            'kecamatan' => 'Banyuwangi',
        ]);
    }

    public function test_marketplace_default_location_includes_the_users_district(): void
    {
        $user = User::factory()->create([
            'desa' => 'Watukebo',
            'kecamatan' => 'Wongsorejo',
        ]);

        $localProduct = Product::factory()->create([
            'desa' => 'Watukebo',
            'kecamatan' => 'Wongsorejo',
        ]);
        Product::factory()->create([
            'desa' => 'Watukebo',
            'kecamatan' => 'Blimbingsari',
        ]);

        $this->actingAs($user)
            ->get(route('marketplace'))
            ->assertInertia(fn ($page) => $page
                ->has('products.data', 1)
                ->where('products.data.0.id', $localProduct->id)
                ->where('currentKecamatan', 'Wongsorejo')
            );
    }

    public function test_marketplace_lists_all_banyuwangi_regions_even_without_products(): void
    {
        $regions = config('banyuwangi_regions');
        $expectedDistricts = array_keys($regions);
        sort($expectedDistricts, SORT_STRING);
        $expectedVillageCount = array_sum(array_map('count', $regions));

        $this->get(route('marketplace', ['desa' => 'all']))
            ->assertInertia(fn ($page) => $page
                ->component('Marketplace/Index')
                ->has('products.data', 0)
                ->where('availableKecamatan', $expectedDistricts)
                ->has('availableVillages', $expectedVillageCount)
                ->where('availableVillages.0.kecamatan', 'Bangorejo')
                ->where('availableVillages.0.desa', 'Bangorejo')
            );
    }

    public function test_marketplace_can_filter_same_named_village_in_a_selected_district(): void
    {
        $localProduct = Product::factory()->create([
            'desa' => 'Watukebo',
            'kecamatan' => 'Wongsorejo',
        ]);
        Product::factory()->create([
            'desa' => 'Watukebo',
            'kecamatan' => 'Blimbingsari',
        ]);

        $this->get(route('marketplace', ['desa' => 'Watukebo', 'kecamatan' => 'Wongsorejo']))
            ->assertInertia(fn ($page) => $page
                ->has('products.data', 1)
                ->where('products.data.0.id', $localProduct->id)
            );
    }

    public function test_user_can_update_product_without_changing_photo(): void
    {
        Storage::fake('public');

        $user = User::factory()->create([
            'desa' => 'Tukangkayu',
            'kecamatan' => 'Banyuwangi',
        ]);

        $product = Product::factory()->create([
            'user_id' => $user->id,
            'title' => 'Sayuran Segar',
            'photo' => 'products/sample.jpg',
            'price' => 5000,
            'quantity' => 2,
            'unit' => 'kg',
            'condition' => ProductCondition::LAYAK_KONSUMSI,
            'category' => ProductCategory::SAYUR_BUAH,
            'transaction_mode' => TransactionMode::SELL,
        ]);

        $response = $this->actingAs($user)->put("/products/{$product->id}", [
            'title' => 'Sayuran Segar Diupdate',
            'description' => 'Deskripsi baru',
            'category' => ProductCategory::SAYUR_BUAH->value,
            'condition' => ProductCondition::LAYAK_KONSUMSI->value,
            'weight_grams' => 2000,
            'quantity' => 3,
            'unit' => 'kg',
            'transaction_mode' => TransactionMode::SELL->value,
            'price' => 7000,
            'pickup_type' => PickupType::RUMAH->value,
        ]);

        $response->assertRedirect(route('products.mine'));
        $response->assertSessionHas('success', 'Produk berhasil diperbarui!');

        $this->assertDatabaseHas('products', [
            'id' => $product->id,
            'title' => 'Sayuran Segar Diupdate',
            'photo' => 'products/sample.jpg', // Photo remains intact
            'price' => 7000,
            'quantity' => 3,
        ]);
    }

    public function test_raw_food_sale_requires_at_least_500_grams_total(): void
    {
        Storage::fake('public');
        $user = User::factory()->create([
            'desa' => 'Tukangkayu',
            'kecamatan' => 'Banyuwangi',
        ]);

        $this->actingAs($user)
            ->post('/products', $this->sellingProductPayload(['weight_grams' => 499]))
            ->assertSessionHasErrors('weight_grams');

        $this->actingAs($user)
            ->post('/products', $this->sellingProductPayload(['weight_grams' => 500]))
            ->assertRedirect(route('marketplace'))
            ->assertSessionHas('success', 'Produk berhasil diunggah!');
    }

    public function test_processed_food_sale_requires_at_least_1000_grams_total(): void
    {
        Storage::fake('public');
        $user = User::factory()->create([
            'role' => UserRole::VERIFIED_SELLER,
            'desa' => 'Tukangkayu',
            'kecamatan' => 'Banyuwangi',
        ]);

        $this->actingAs($user)
            ->post('/products', $this->sellingProductPayload([
                'category' => ProductCategory::OLAHAN_UMKM->value,
                'condition' => ProductCondition::LAYAK_OLAH->value,
                'weight_grams' => 999,
            ]))
            ->assertSessionHasErrors('weight_grams');
    }

    public function test_seller_cannot_edit_sale_below_the_category_weight_minimum(): void
    {
        $user = User::factory()->create();
        $product = Product::factory()->create([
            'user_id' => $user->id,
            'category' => ProductCategory::SAYUR_BUAH,
            'transaction_mode' => TransactionMode::SELL,
            'weight_grams' => 1000,
        ]);

        $this->actingAs($user)
            ->put("/products/{$product->id}", $this->sellingProductPayload([
                'photo' => null,
                'weight_grams' => 499,
            ]))
            ->assertSessionHasErrors('weight_grams');

        $this->assertSame(1000, $product->fresh()->weight_grams);
    }

    public function test_donation_under_the_selling_minimum_can_still_be_listed(): void
    {
        Storage::fake('public');
        $user = User::factory()->create([
            'desa' => 'Tukangkayu',
            'kecamatan' => 'Banyuwangi',
        ]);

        $this->actingAs($user)
            ->post('/products', $this->sellingProductPayload([
                'weight_grams' => 100,
                'unit' => 'gram',
                'transaction_mode' => TransactionMode::DONATE->value,
                'price' => null,
            ]))
            ->assertRedirect(route('marketplace'))
            ->assertSessionHas('success', 'Produk berhasil diunggah!');
    }

    private function sellingProductPayload(array $overrides = []): array
    {
        return array_merge([
            'title' => 'Sayuran sisa panen',
            'description' => 'Sayuran masih dalam kondisi baik.',
            'photo' => UploadedFile::fake()->image('sayuran.jpg'),
            'category' => ProductCategory::SAYUR_BUAH->value,
            'condition' => ProductCondition::LAYAK_KONSUMSI->value,
            'weight_grams' => 500,
            'quantity' => 1,
            'unit' => 'gram',
            'transaction_mode' => TransactionMode::SELL->value,
            'price' => 5000,
            'pickup_type' => PickupType::RUMAH->value,
        ], $overrides);
    }
}
