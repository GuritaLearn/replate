<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Product;
use App\Enums\ProductCategory;
use App\Enums\ProductCondition;
use App\Enums\TransactionMode;
use App\Enums\PickupType;
use App\Enums\ProductStatus;
use App\Enums\TransactionStatus;
use App\Enums\TransactionType;
use App\Enums\UserRole;
use App\Models\Transaction;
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

    public function test_marketplace_hides_zero_stock_fully_reserved_and_expired_products(): void
    {
        $seller = User::factory()->create(['desa' => 'Tukangkayu', 'kecamatan' => 'Banyuwangi']);
        $buyer = User::factory()->create(['desa' => 'Tukangkayu', 'kecamatan' => 'Banyuwangi']);

        $available = Product::factory()->create([
            'user_id' => $seller->id,
            'desa' => 'Tukangkayu',
            'kecamatan' => 'Banyuwangi',
            'quantity' => 2,
            'status' => ProductStatus::ACTIVE,
            'timeout_at' => now()->addHours(10),
        ]);

        // 1. quantity = 0 tapi status masih active
        Product::factory()->create([
            'user_id' => $seller->id,
            'desa' => 'Tukangkayu',
            'kecamatan' => 'Banyuwangi',
            'quantity' => 0,
            'status' => ProductStatus::ACTIVE,
        ]);

        // 2. Seluruh stok sedang dipesan (pending)
        $reserved = Product::factory()->create([
            'user_id' => $seller->id,
            'desa' => 'Tukangkayu',
            'kecamatan' => 'Banyuwangi',
            'quantity' => 2,
            'status' => ProductStatus::ACTIVE,
        ]);
        Transaction::create([
            'product_id' => $reserved->id,
            'buyer_id' => $buyer->id,
            'seller_id' => $seller->id,
            'type' => TransactionType::SALE,
            'status' => TransactionStatus::PENDING,
            'quantity' => 2,
        ]);

        // 3. Sudah melewati batas waktu tayang
        Product::factory()->create([
            'user_id' => $seller->id,
            'desa' => 'Tukangkayu',
            'kecamatan' => 'Banyuwangi',
            'quantity' => 3,
            'status' => ProductStatus::TIMEOUT_STAGE_1,
            'timeout_at' => now()->subMinute(),
        ]);

        // 4. Sudah terjual (sold)
        Product::factory()->create([
            'user_id' => $seller->id,
            'desa' => 'Tukangkayu',
            'kecamatan' => 'Banyuwangi',
            'quantity' => 0,
            'status' => ProductStatus::SOLD,
        ]);

        $this->get(route('marketplace', ['desa' => 'Tukangkayu', 'kecamatan' => 'Banyuwangi']))
            ->assertInertia(fn ($page) => $page
                ->has('products.data', 1)
                ->where('products.data.0.id', $available->id)
            );

        $this->get(route('home'))
            ->assertInertia(fn ($page) => $page
                ->has('featuredProducts', 1)
                ->where('featuredProducts.0.id', $available->id)
            );

        $this->get(route('user.profile', $seller->id))
            ->assertInertia(fn ($page) => $page
                ->has('products', 1)
                ->where('products.0.id', $available->id)
                ->has('archivedProducts', 4)
            );
    }

    public function test_expired_product_cannot_be_bought_bartered_or_claimed(): void
    {
        $seller = User::factory()->create(['desa' => 'Tukangkayu', 'kecamatan' => 'Banyuwangi']);
        $buyer = User::factory()->create(['desa' => 'Tukangkayu', 'kecamatan' => 'Banyuwangi']);

        $expiredSellBarter = Product::factory()->create([
            'user_id' => $seller->id,
            'transaction_mode' => TransactionMode::SELL_AND_BARTER,
            'status' => ProductStatus::ACTIVE,
            'quantity' => 2,
            'timeout_at' => now()->subMinutes(5),
        ]);

        $expiredDonate = Product::factory()->create([
            'user_id' => $seller->id,
            'transaction_mode' => TransactionMode::DONATE,
            'category' => ProductCategory::SIAP_SANTAP,
            'status' => ProductStatus::TIMEOUT_STAGE_2,
            'quantity' => 2,
            'timeout_at' => now()->subHours(3),
        ]);

        $this->actingAs($buyer)
            ->post("/products/{$expiredSellBarter->id}/buy", ['quantity' => 1])
            ->assertSessionHas('error');

        $this->actingAs($buyer)
            ->post("/products/{$expiredSellBarter->id}/barter", ['offer_description' => 'Tukar beras'])
            ->assertSessionHas('error');

        $this->actingAs($buyer)
            ->post("/products/{$expiredDonate->id}/claim-donation", ['quantity' => 1])
            ->assertSessionHas('error');

        $this->assertDatabaseCount('transactions', 0);
    }

    public function test_seller_can_disable_partner_transfer_on_create_and_edit(): void
    {
        Storage::fake('public');

        $user = User::factory()->create([
            'desa' => 'Tukangkayu',
            'kecamatan' => 'Banyuwangi',
        ]);

        $this->actingAs($user)
            ->post('/products', $this->sellingProductPayload([
                'allow_partner_transfer' => false,
            ]))
            ->assertRedirect(route('marketplace'));

        $product = Product::firstOrFail();
        $this->assertFalse($product->allow_partner_transfer);

        $this->actingAs($user)
            ->put("/products/{$product->id}", $this->sellingProductPayload([
                'photo' => null,
                'allow_partner_transfer' => true,
            ]))
            ->assertRedirect(route('products.mine'));

        $this->assertTrue($product->fresh()->allow_partner_transfer);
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
