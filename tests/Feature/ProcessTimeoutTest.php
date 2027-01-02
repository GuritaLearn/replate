<?php

namespace Tests\Feature;

use App\Enums\BarterOfferStatus;
use App\Enums\PartnerType;
use App\Enums\ProductCategory;
use App\Enums\ProductStatus;
use App\Enums\TransactionMode;
use App\Enums\TransactionStatus;
use App\Enums\TransactionType;
use App\Enums\UserRole;
use App\Models\BarterOffer;
use App\Models\PartnerProfile;
use App\Models\Product;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProcessTimeoutTest extends TestCase
{
    use RefreshDatabase;

    public function test_stage_1_discounts_product_price_by_25_percent(): void
    {
        $product = Product::factory()->create([
            'price' => 10000,
            'discounted_price' => null,
            'status' => ProductStatus::ACTIVE,
            'timer_paused' => false,
            'timeout_stage1_at' => now()->subMinute(),
            'timeout_at' => now()->addHours(12),
        ]);

        $this->artisan('products:process-timeout')->assertSuccessful();

        $product->refresh();
        $this->assertEquals(ProductStatus::TIMEOUT_STAGE_1, $product->status);
        $this->assertEquals(7500, $product->discounted_price);
    }

    public function test_stage_2_transfers_expired_sell_or_barter_directly_to_partner_without_public_donation(): void
    {
        $seller = User::factory()->create();
        $buyer = User::factory()->create();
        $partnerUser = User::factory()->create(['role' => UserRole::PARTNER]);

        PartnerProfile::create([
            'user_id' => $partnerUser->id,
            'partner_type' => PartnerType::UMKM->value,
            'daily_capacity_kg' => 100,
            'today_received_kg' => 0,
            'is_active' => true,
        ]);

        $product = Product::factory()->create([
            'user_id' => $seller->id,
            'transaction_mode' => TransactionMode::SELL_AND_BARTER,
            'condition' => 'layak_konsumsi',
            'weight_grams' => 2000,
            'status' => ProductStatus::TIMEOUT_STAGE_1,
            'timer_paused' => false,
            'timeout_at' => now()->subMinute(),
        ]);

        $offer = BarterOffer::create([
            'product_id' => $product->id,
            'offerer_id' => $buyer->id,
            'offer_description' => 'Tukar dengan buah',
            'status' => BarterOfferStatus::PENDING,
        ]);

        $this->artisan('products:process-timeout')->assertSuccessful();

        $product->refresh();
        $offer->refresh();

        $this->assertEquals(ProductStatus::TIMEOUT_STAGE_3, $product->status);
        $this->assertEquals(BarterOfferStatus::REJECTED, $offer->status);
        $this->assertDatabaseHas('transactions', [
            'product_id' => $product->id,
            'partner_id' => $partnerUser->id,
            'type' => TransactionType::PARTNER_TRANSFER->value,
        ]);
    }

    public function test_stage_2_moves_expired_donate_listing_to_donation_window(): void
    {
        $seller = User::factory()->create();

        $product = Product::factory()->create([
            'user_id' => $seller->id,
            'transaction_mode' => TransactionMode::DONATE,
            'status' => ProductStatus::ACTIVE,
            'timer_paused' => false,
            'timeout_at' => now()->subMinute(),
        ]);

        $this->artisan('products:process-timeout')->assertSuccessful();

        $this->assertEquals(ProductStatus::TIMEOUT_STAGE_2, $product->fresh()->status);
    }

    public function test_stage_3_transfers_unclaimed_donation_to_partner(): void
    {
        $seller = User::factory()->create();
        $partnerUser = User::factory()->create(['role' => UserRole::PARTNER]);

        PartnerProfile::create([
            'user_id' => $partnerUser->id,
            'partner_type' => PartnerType::UMKM->value,
            'daily_capacity_kg' => 100,
            'today_received_kg' => 0,
            'is_active' => true,
        ]);

        $product = Product::factory()->create([
            'user_id' => $seller->id,
            'condition' => 'layak_konsumsi',
            'weight_grams' => 2000,
            'status' => ProductStatus::TIMEOUT_STAGE_2,
            'timer_paused' => false,
            'timeout_at' => now()->subHours(25),
        ]);

        $this->artisan('products:process-timeout')->assertSuccessful();

        $product->refresh();
        $this->assertEquals(ProductStatus::TIMEOUT_STAGE_3, $product->status);

        $this->assertDatabaseHas('transactions', [
            'product_id' => $product->id,
            'seller_id' => $seller->id,
            'buyer_id' => $partnerUser->id,
            'partner_id' => $partnerUser->id,
            'status' => TransactionStatus::PENDING->value,
        ]);
    }

    public function test_stage_3_waits_when_partner_capacity_is_full_and_retries_later(): void
    {
        $seller = User::factory()->create();
        $partnerUser = User::factory()->create(['role' => UserRole::PARTNER]);
        $partner = PartnerProfile::create([
            'user_id' => $partnerUser->id,
            'partner_type' => PartnerType::UMKM->value,
            'daily_capacity_kg' => 2,
            'today_received_kg' => 2,
            'is_active' => true,
        ]);
        $product = Product::factory()->create([
            'user_id' => $seller->id,
            'condition' => 'layak_konsumsi',
            'weight_grams' => 2000,
            'status' => ProductStatus::TIMEOUT_STAGE_2,
            'timer_paused' => false,
            'timeout_at' => now()->subHours(25),
        ]);

        $this->artisan('products:process-timeout')->assertSuccessful();

        $product->refresh();
        $this->assertEquals(ProductStatus::TIMEOUT_STAGE_2, $product->status);
        $this->assertDatabaseMissing('transactions', [
            'product_id' => $product->id,
            'type' => TransactionType::PARTNER_TRANSFER->value,
        ]);

        $partner->update(['today_received_kg' => 0]);

        $this->artisan('products:process-timeout')->assertSuccessful();

        $this->assertEquals(ProductStatus::TIMEOUT_STAGE_3, $product->fresh()->status);
        $this->assertDatabaseHas('transactions', [
            'product_id' => $product->id,
            'type' => TransactionType::PARTNER_TRANSFER->value,
        ]);
    }

    public function test_stage_3_waits_for_an_open_donation_claim_before_partner_transfer(): void
    {
        $seller = User::factory()->create();
        $claimant = User::factory()->create();
        $partnerUser = User::factory()->create(['role' => UserRole::PARTNER]);

        PartnerProfile::create([
            'user_id' => $partnerUser->id,
            'partner_type' => PartnerType::UMKM->value,
            'daily_capacity_kg' => 100,
            'today_received_kg' => 0,
            'is_active' => true,
        ]);

        $product = Product::factory()->create([
            'user_id' => $seller->id,
            'condition' => 'layak_konsumsi',
            'weight_grams' => 2000,
            'status' => ProductStatus::TIMEOUT_STAGE_2,
            'timer_paused' => false,
            'timeout_at' => now()->subHours(25),
        ]);

        Transaction::create([
            'product_id' => $product->id,
            'buyer_id' => $claimant->id,
            'seller_id' => $seller->id,
            'type' => TransactionType::DONATION,
            'status' => TransactionStatus::PENDING,
            'quantity' => 1,
        ]);

        $this->artisan('products:process-timeout')->assertSuccessful();

        $this->assertEquals(ProductStatus::TIMEOUT_STAGE_2, $product->fresh()->status);
        $this->assertDatabaseMissing('transactions', [
            'product_id' => $product->id,
            'type' => TransactionType::PARTNER_TRANSFER->value,
        ]);
    }

    public function test_expired_paused_timer_is_unpaused_and_pending_offers_rejected(): void
    {
        $seller = User::factory()->create();
        $offerer = User::factory()->create();

        $product = Product::factory()->create([
            'user_id' => $seller->id,
            'timer_paused' => true,
            'timer_paused_at' => now()->subHours(13),
        ]);

        $offer = BarterOffer::create([
            'product_id' => $product->id,
            'offerer_id' => $offerer->id,
            'offer_description' => 'Barter sayur',
            'status' => BarterOfferStatus::PENDING,
        ]);

        $this->artisan('products:process-timeout')->assertSuccessful();

        $product->refresh();
        $offer->refresh();

        $this->assertFalse($product->timer_paused);
        $this->assertNull($product->timer_paused_at);
        $this->assertEquals(BarterOfferStatus::REJECTED, $offer->status);
    }

    public function test_stage_3_transfers_siap_santap_after_2_hours_to_kompos_or_maggot_only(): void
    {
        $seller = User::factory()->create();
        $umkmUser = User::factory()->create(['role' => UserRole::PARTNER]);
        $peternakUser = User::factory()->create(['role' => UserRole::PARTNER]);
        $komposUser = User::factory()->create(['role' => UserRole::PARTNER]);

        PartnerProfile::create([
            'user_id' => $umkmUser->id,
            'partner_type' => PartnerType::UMKM->value,
            'daily_capacity_kg' => 100,
            'today_received_kg' => 0,
            'is_active' => true,
        ]);
        PartnerProfile::create([
            'user_id' => $peternakUser->id,
            'partner_type' => PartnerType::PETERNAK->value,
            'daily_capacity_kg' => 100,
            'today_received_kg' => 0,
            'is_active' => true,
        ]);
        PartnerProfile::create([
            'user_id' => $komposUser->id,
            'partner_type' => PartnerType::KOMPOS->value,
            'daily_capacity_kg' => 100,
            'today_received_kg' => 0,
            'is_active' => true,
        ]);

        // Belum 2 jam di jalur donasi: belum dialihkan
        $tooEarly = Product::factory()->create([
            'user_id' => $seller->id,
            'category' => ProductCategory::SIAP_SANTAP->value,
            'condition' => 'layak_konsumsi',
            'weight_grams' => 2000,
            'status' => ProductStatus::TIMEOUT_STAGE_2,
            'timer_paused' => false,
            'timeout_at' => now()->subHour(),
        ]);

        // Sudah lewat 2 jam di jalur donasi: langsung dialihkan ke kompos/maggot (bukan UMKM atau peternak)
        $readyToTransfer = Product::factory()->create([
            'user_id' => $seller->id,
            'category' => ProductCategory::SIAP_SANTAP->value,
            'condition' => 'layak_konsumsi',
            'weight_grams' => 2000,
            'status' => ProductStatus::TIMEOUT_STAGE_2,
            'timer_paused' => false,
            'timeout_at' => now()->subHours(3),
        ]);

        $this->artisan('products:process-timeout')->assertSuccessful();

        $this->assertEquals(ProductStatus::TIMEOUT_STAGE_2, $tooEarly->fresh()->status);
        $this->assertEquals(ProductStatus::TIMEOUT_STAGE_3, $readyToTransfer->fresh()->status);
        $this->assertDatabaseHas('transactions', [
            'product_id' => $readyToTransfer->id,
            'partner_id' => $komposUser->id,
            'type' => TransactionType::PARTNER_TRANSFER->value,
        ]);
    }

    public function test_expired_product_without_partner_consent_closes_without_partner_transfer(): void
    {
        $seller = User::factory()->create();
        $buyer = User::factory()->create();
        $partnerUser = User::factory()->create(['role' => UserRole::PARTNER]);

        PartnerProfile::create([
            'user_id' => $partnerUser->id,
            'partner_type' => PartnerType::UMKM->value,
            'daily_capacity_kg' => 100,
            'today_received_kg' => 0,
            'is_active' => true,
        ]);

        $sellBarterProduct = Product::factory()->create([
            'user_id' => $seller->id,
            'transaction_mode' => TransactionMode::SELL_AND_BARTER,
            'condition' => 'layak_konsumsi',
            'weight_grams' => 2000,
            'status' => ProductStatus::TIMEOUT_STAGE_1,
            'timer_paused' => false,
            'allow_partner_transfer' => false,
            'timeout_at' => now()->subMinute(),
        ]);

        $offer = BarterOffer::create([
            'product_id' => $sellBarterProduct->id,
            'offerer_id' => $buyer->id,
            'offer_description' => 'Tukar dengan telur',
            'status' => BarterOfferStatus::PENDING,
        ]);

        $donateProduct = Product::factory()->create([
            'user_id' => $seller->id,
            'transaction_mode' => TransactionMode::DONATE,
            'condition' => 'layak_konsumsi',
            'weight_grams' => 2000,
            'status' => ProductStatus::TIMEOUT_STAGE_2,
            'timer_paused' => false,
            'allow_partner_transfer' => false,
            'timeout_at' => now()->subHours(25),
        ]);

        $this->artisan('products:process-timeout')->assertSuccessful();

        $this->assertEquals(ProductStatus::EXPIRED, $sellBarterProduct->fresh()->status);
        $this->assertEquals(BarterOfferStatus::REJECTED, $offer->fresh()->status);
        $this->assertEquals(ProductStatus::EXPIRED, $donateProduct->fresh()->status);

        $this->assertDatabaseMissing('transactions', [
            'product_id' => $sellBarterProduct->id,
            'type' => TransactionType::PARTNER_TRANSFER->value,
        ]);
        $this->assertDatabaseMissing('transactions', [
            'product_id' => $donateProduct->id,
            'type' => TransactionType::PARTNER_TRANSFER->value,
        ]);
    }
}
