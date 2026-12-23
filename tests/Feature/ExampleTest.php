<?php

namespace Tests\Feature;

use App\Enums\ProductStatus;
use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    use RefreshDatabase;
    /**
     * A basic test example.
     */
    public function test_the_application_returns_a_successful_response(): void
    {
        $response = $this->get('/');

        $response->assertStatus(200);
    }

    public function test_homepage_only_features_products_that_are_available(): void
    {
        $availableProduct = Product::factory()->create([
            'title' => 'Pangan tersedia',
            'quantity' => 2,
            'created_at' => now()->subDay(),
        ]);

        $discountedProduct = Product::factory()->create([
            'title' => 'Produk diskon tersedia',
            'quantity' => 1,
            'status' => ProductStatus::TIMEOUT_STAGE_1,
            'timeout_at' => now()->addHours(2),
            'created_at' => now()->subHours(2),
        ]);

        $pausedProduct = Product::factory()->create([
            'title' => 'Timer dijeda',
            'quantity' => 1,
            'timer_paused' => true,
            'timeout_at' => now()->subHour(),
            'created_at' => now()->subHours(6),
        ]);

        $donationProduct = Product::factory()->create([
            'title' => 'Donasi tersedia',
            'quantity' => 1,
            'status' => ProductStatus::TIMEOUT_STAGE_2,
            'timeout_at' => now()->subHours(6),
            'created_at' => now()->subHours(12),
        ]);

        Product::factory()->create([
            'title' => 'Pangan habis',
            'quantity' => 0,
            'created_at' => now(),
        ]);

        Product::factory()->create([
            'title' => 'Listing kedaluwarsa',
            'timeout_at' => now()->subHour(),
            'created_at' => now()->subHours(2),
        ]);

        Product::factory()->create([
            'title' => 'Donasi kedaluwarsa',
            'status' => ProductStatus::TIMEOUT_STAGE_2,
            'timeout_at' => now()->subHours(25),
            'created_at' => now()->subHours(25),
        ]);

        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Welcome')
                ->has('featuredProducts', 4)
                ->where('featuredProducts.0.id', $discountedProduct->id)
                ->where('featuredProducts.1.id', $pausedProduct->id)
                ->where('featuredProducts.2.id', $donationProduct->id)
                ->where('featuredProducts.3.id', $availableProduct->id)
            );
    }
}
