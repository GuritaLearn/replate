<?php

namespace Tests\Feature;

use App\Enums\NotificationType;
use App\Enums\PartnerType;
use App\Enums\PickupType;
use App\Enums\ProductCondition;
use App\Enums\ProductStatus;
use App\Enums\TransactionMode;
use App\Enums\TransactionStatus;
use App\Enums\TransactionType;
use App\Enums\UserRole;
use App\Models\Notification;
use App\Models\PartnerProfile;
use App\Models\Product;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DropPointTimeoutTest extends TestCase
{
    use RefreshDatabase;

    public function test_seller_can_mark_confirmed_drop_point_transaction_as_dropped_off(): void
    {
        $seller = User::factory()->create();
        $buyer = User::factory()->create();

        $product = Product::factory()->create([
            'user_id' => $seller->id,
            'pickup_type' => PickupType::DROP_POINT,
            'pickup_address' => 'Pos Drop-Off BUMDes Tukangkayu',
            'timeout_at' => now()->addHours(10),
            'status' => ProductStatus::ACTIVE,
        ]);

        $transaction = Transaction::create([
            'product_id' => $product->id,
            'buyer_id' => $buyer->id,
            'seller_id' => $seller->id,
            'type' => TransactionType::SALE,
            'status' => TransactionStatus::CONFIRMED,
            'quantity' => 1,
        ]);

        $response = $this->actingAs($seller)
            ->patch("/transactions/{$transaction->id}/mark-dropped-off");

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $transaction->refresh();

        $this->assertNotNull($transaction->dropped_off_at);
        $this->assertNotNull($transaction->pickup_deadline_at);
        $this->assertTrue($transaction->pickup_deadline_at->gt(now()->addHours(3)));

        $this->assertDatabaseHas('notifications', [
            'user_id' => $buyer->id,
            'type' => NotificationType::TRANSACTION->value,
            'title' => 'Barang Sudah di Pos Drop Point',
        ]);
    }

    public function test_buyer_cannot_mark_transaction_as_dropped_off(): void
    {
        $seller = User::factory()->create();
        $buyer = User::factory()->create();

        $product = Product::factory()->create([
            'user_id' => $seller->id,
            'pickup_type' => PickupType::DROP_POINT,
        ]);

        $transaction = Transaction::create([
            'product_id' => $product->id,
            'buyer_id' => $buyer->id,
            'seller_id' => $seller->id,
            'type' => TransactionType::DONATION,
            'status' => TransactionStatus::CONFIRMED,
            'quantity' => 1,
        ]);

        $response = $this->actingAs($buyer)
            ->patch("/transactions/{$transaction->id}/mark-dropped-off");

        $response->assertRedirect();
        $response->assertSessionHas('error');

        $transaction->refresh();
        $this->assertNull($transaction->dropped_off_at);
    }

    public function test_uncollected_drop_point_relists_fresh_product_via_timeout_command(): void
    {
        $seller = User::factory()->create();
        $buyer = User::factory()->create();

        $product = Product::factory()->create([
            'user_id' => $seller->id,
            'pickup_type' => PickupType::DROP_POINT,
            'pickup_address' => 'Pos Drop-Off BUMDes Tukangkayu',
            'transaction_mode' => TransactionMode::SELL,
            'status' => ProductStatus::ACTIVE,
            'quantity' => 2,
            'timeout_at' => now()->addHours(12),
        ]);

        $transaction = Transaction::create([
            'product_id' => $product->id,
            'buyer_id' => $buyer->id,
            'seller_id' => $seller->id,
            'type' => TransactionType::SALE,
            'status' => TransactionStatus::CONFIRMED,
            'quantity' => 2,
            'dropped_off_at' => now()->subHours(5),
            'pickup_deadline_at' => now()->subHour(),
        ]);

        $this->artisan('products:process-timeout')->assertExitCode(0);

        $transaction->refresh();
        $product->refresh();

        $this->assertEquals(TransactionStatus::CANCELLED, $transaction->status);
        $this->assertStringContainsString('Pos Drop Point', $transaction->notes);
        $this->assertEquals(ProductStatus::ACTIVE, $product->status);
        $this->assertEquals(2, $product->quantity);
        $this->assertDatabaseMissing('transactions', [
            'product_id' => $product->id,
            'type' => TransactionType::PARTNER_TRANSFER->value,
        ]);

        $this->assertTrue(
            Notification::where('user_id', $seller->id)
                ->where('title', 'Barang Drop Point Kembali Tayang')
                ->exists()
        );
    }

    public function test_uncollected_drop_point_routes_expired_product_to_partner(): void
    {
        $seller = User::factory()->create(['desa' => 'Tukangkayu', 'kecamatan' => 'Banyuwangi']);
        $buyer = User::factory()->create();
        $partnerUser = User::factory()->create(['role' => UserRole::PARTNER]);

        $partnerProfile = PartnerProfile::create([
            'user_id' => $partnerUser->id,
            'partner_type' => PartnerType::KOMPOS->value,
            'daily_capacity_kg' => 50,
            'today_received_kg' => 0,
            'is_active' => true,
        ]);

        $product = Product::factory()->create([
            'user_id' => $seller->id,
            'pickup_type' => PickupType::DROP_POINT,
            'pickup_address' => 'Pos Drop-Off BUMDes Tukangkayu',
            'condition' => ProductCondition::LAYAK_PAKAN_KOMPOS,
            'status' => ProductStatus::TIMEOUT_STAGE_2,
            'quantity' => 1,
            'weight_grams' => 3000,
            'timeout_at' => now()->subHour(),
        ]);

        $transaction = Transaction::create([
            'product_id' => $product->id,
            'buyer_id' => $buyer->id,
            'seller_id' => $seller->id,
            'type' => TransactionType::DONATION,
            'status' => TransactionStatus::CONFIRMED,
            'quantity' => 1,
            'dropped_off_at' => now()->subHours(5),
            'pickup_deadline_at' => now()->subMinutes(30),
        ]);

        $this->artisan('products:process-timeout')->assertExitCode(0);

        $transaction->refresh();
        $product->refresh();
        $partnerProfile->refresh();

        $this->assertEquals(TransactionStatus::CANCELLED, $transaction->status);
        $this->assertEquals(ProductStatus::DIALIHKAN_KE_MITRA, $product->status);
        $this->assertEquals(3, $partnerProfile->today_received_kg);

        $this->assertDatabaseHas('transactions', [
            'product_id' => $product->id,
            'seller_id' => $seller->id,
            'partner_id' => $partnerUser->id,
            'type' => TransactionType::PARTNER_TRANSFER->value,
            'status' => TransactionStatus::PENDING->value,
        ]);
    }

    public function test_drop_point_sale_not_cancelled_by_two_hour_home_cod_rule(): void
    {
        $seller = User::factory()->create();
        $buyer = User::factory()->create();

        $product = Product::factory()->create([
            'user_id' => $seller->id,
            'pickup_type' => PickupType::DROP_POINT,
            'status' => ProductStatus::ACTIVE,
            'timeout_at' => now()->addHours(12),
        ]);

        $transaction = Transaction::create([
            'product_id' => $product->id,
            'buyer_id' => $buyer->id,
            'seller_id' => $seller->id,
            'type' => TransactionType::SALE,
            'status' => TransactionStatus::CONFIRMED,
            'quantity' => 1,
        ]);

        // Simulasikan transaksi confirmed sudah 3 jam tapi baru ditaruh di drop point (deadline masih 3 jam ke depan)
        $transaction->forceFill([
            'updated_at' => now()->subHours(3),
            'dropped_off_at' => now()->subHour(),
            'pickup_deadline_at' => now()->addHours(3),
        ])->saveQuietly();

        $this->artisan('products:process-timeout')->assertExitCode(0);

        $transaction->refresh();
        $this->assertEquals(TransactionStatus::CONFIRMED, $transaction->status);
    }

    public function test_seller_cannot_expire_drop_point_before_deadline_but_can_after_deadline(): void
    {
        $seller = User::factory()->create();
        $buyer = User::factory()->create();

        $product = Product::factory()->create([
            'user_id' => $seller->id,
            'pickup_type' => PickupType::DROP_POINT,
            'status' => ProductStatus::ACTIVE,
            'timeout_at' => now()->addHours(10),
        ]);

        $transaction = Transaction::create([
            'product_id' => $product->id,
            'buyer_id' => $buyer->id,
            'seller_id' => $seller->id,
            'type' => TransactionType::SALE,
            'status' => TransactionStatus::CONFIRMED,
            'quantity' => 1,
            'dropped_off_at' => now()->subHour(),
            'pickup_deadline_at' => now()->addHours(3),
        ]);

        $blockedResponse = $this->actingAs($seller)
            ->patch("/transactions/{$transaction->id}/drop-point-expired");

        $blockedResponse->assertSessionHas('error');
        $this->assertEquals(TransactionStatus::CONFIRMED, $transaction->fresh()->status);

        $transaction->forceFill(['pickup_deadline_at' => now()->subMinutes(5)])->saveQuietly();

        $okResponse = $this->actingAs($seller)
            ->patch("/transactions/{$transaction->id}/drop-point-expired");

        $okResponse->assertSessionHas('success');
        $this->assertEquals(TransactionStatus::CANCELLED, $transaction->fresh()->status);
    }
}
