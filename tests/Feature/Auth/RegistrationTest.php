<?php

namespace Tests\Feature\Auth;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RegistrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_registration_screen_can_be_rendered(): void
    {
        $response = $this->get('/register');

        $response->assertStatus(200);
    }

    public function test_new_users_can_register(): void
    {
        $response = $this->post('/register', [
            'name' => 'Test User',
            'email' => 'test@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
            'desa' => 'Sumbermulyo',
            'kecamatan' => 'Pesanggaran',
            'address' => 'Dusun Krajan RT 01',
            'whatsapp_number' => '08123456789',
        ]);

        $this->assertAuthenticated();
        $response->assertRedirect(route('dashboard', absolute: false));
    }

    public function test_registration_rejects_a_village_from_another_district(): void
    {
        $response = $this->post('/register', [
            'name' => 'Test User',
            'email' => 'test@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
            'desa' => 'Watukebo',
            'kecamatan' => 'Banyuwangi',
            'address' => 'Kelurahan Tukangkayu, Kecamatan Banyuwangi',
        ]);

        $response->assertSessionHasErrors('desa');
    }

    public function test_registration_rejects_an_unknown_district(): void
    {
        $response = $this->post('/register', [
            'name' => 'Test User',
            'email' => 'test@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
            'desa' => 'Sumbermulyo',
            'kecamatan' => 'Bantul',
            'address' => 'Alamat contoh',
        ]);

        $response->assertSessionHasErrors(['desa', 'kecamatan']);
    }
}
