<?php

namespace Tests\Feature;

use App\Enums\PartnerType;
use App\Enums\ProductCondition;
use App\Enums\ProductStatus;
use App\Enums\TransactionMode;
use App\Enums\TransactionStatus;
use App\Enums\TransactionType;
use App\Enums\UserRole;
use App\Models\PartnerProfile;
use App\Models\Product;
use App\Models\Transaction;
use App\Models\User;
use App\Services\TransactionService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class TransactionServiceRefactorTest extends TestCase
{
    use RefreshDatabase;

    public function test_purchase_respects_available_stock(): void
    {
        $seller = User::factory()->create();
        $buyer = User::factory()->create();

        $product = Product::factory()->create([
            'user_id' => $seller->id,
            'status' => ProductStatus::ACTIVE,
            'transaction_mode' => TransactionMode::SELL,
            'quantity' => 2,
            'price' => 10000,
            'unit' => 'pcs',
        ]);

        $service = app(TransactionService::class);

        // Pembelian 1 unit berhasil
        $tx1 = $service->createPurchase($product, $buyer, 1);
        $this->assertEquals(TransactionStatus::PENDING, $tx1->status);
        $this->assertEquals(1, $tx1->quantity);

        // Pembelian kedua 2 unit gagal karena sisa stok hanya 1
        $this->expectException(\RuntimeException::class);
        $service->createPurchase($product, $buyer, 2);
    }

    public function test_complete_transaction_uses_structured_quantity_and_awards_points(): void
    {
        Storage::fake('public');

        $seller = User::factory()->create(['points' => 0]);
        $buyer = User::factory()->create();

        $product = Product::factory()->create([
            'user_id' => $seller->id,
            'status' => ProductStatus::ACTIVE,
            'condition' => ProductCondition::LAYAK_KONSUMSI,
            'quantity' => 3,
            'weight_grams' => 3000,
            'unit' => 'pcs',
        ]);

        $transaction = Transaction::create([
            'product_id' => $product->id,
            'buyer_id' => $buyer->id,
            'seller_id' => $seller->id,
            'type' => TransactionType::SALE,
            'status' => TransactionStatus::CONFIRMED,
            'quantity' => 2,
            'notes' => 'Catatan pesanan manual tanpa format regex',
            'proof_photo' => 'proofs/dummy.jpg',
        ]);

        $service = app(TransactionService::class);
        $service->completeTransaction($transaction);

        $transaction->refresh();
        $product->refresh();
        $seller->refresh();

        $this->assertEquals(TransactionStatus::COMPLETED, $transaction->status);
        $this->assertEquals(2000, $transaction->weight_grams);
        $this->assertEquals(1, $product->quantity); // 3 - 2 = 1 sisa stok
        $this->assertEquals(1000, $product->weight_grams);
        $this->assertTrue($seller->points > 0);
    }

    public function test_dispute_resolves_dynamic_bumdes_address(): void
    {
        $admin = User::factory()->create([
            'role' => UserRole::ADMIN,
            'address' => 'Gedung Serbaguna RW 05',
        ]);

        $seller = User::factory()->create(['desa' => 'Tukangkayu', 'kecamatan' => 'Banyuwangi']);
        $buyer = User::factory()->create();
        $partnerUser = User::factory()->create(['role' => UserRole::PARTNER]);

        PartnerProfile::create([
            'user_id' => $partnerUser->id,
            'partner_type' => PartnerType::KOMPOS->value,
            'daily_capacity_kg' => 500,
            'today_received_kg' => 0,
            'is_active' => true,
        ]);

        $product = Product::factory()->create([
            'user_id' => $seller->id,
            'desa' => 'Tukangkayu',
            'kecamatan' => 'Banyuwangi',
            'status' => ProductStatus::ACTIVE,
            'condition' => ProductCondition::LAYAK_PAKAN_KOMPOS,
            'weight_grams' => 2000,
        ]);

        $transaction = Transaction::create([
            'product_id' => $product->id,
            'buyer_id' => $buyer->id,
            'seller_id' => $seller->id,
            'type' => TransactionType::SALE,
            'status' => TransactionStatus::CONFIRMED,
            'quantity' => 1,
        ]);

        $service = app(TransactionService::class);
        $ticketCode = $service->processDispute($transaction, $buyer);

        $transaction->refresh();
        $product->refresh();

        $this->assertStringContainsString('DROP-TX', $ticketCode);
        $this->assertEquals(TransactionStatus::DISPUTE_SPOILED, $transaction->status);
        $this->assertStringContainsString('Gedung Serbaguna RW 05', $transaction->notes);
        $this->assertStringContainsString('Gedung Serbaguna RW 05', $product->pickup_address);
    }
}
