<?php

namespace Database\Seeders;

use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Seeder;
use RuntimeException;

class BanyuwangiDemoLocationSeeder extends Seeder
{
    private const DEMO_EMAILS = [
        'admin@replate.com',
        'seller@replate.com',
        'partner@replate.com',
        'kompos@replate.com',
        'maggot@replate.com',
        'user@replate.com',
        'sari@replate.com',
        'joko@replate.com',
        'dewi@replate.com',
        'barokah@replate.com',
        'ning@replate.com',
        'roti@replate.com',
        'hadi@replate.com',
        'ratna@replate.com',
        'sejahtera@replate.com',
        'agus@replate.com',
        'endang@replate.com',
        'bundo@replate.com',
        'rendi@replate.com',
        'wati@replate.com',
    ];

    public function run(): void
    {
        if (! app()->environment('local', 'testing')) {
            throw new RuntimeException('Demo location updates are only allowed in local or testing environments.');
        }

        $demoUsers = User::whereIn('email', self::DEMO_EMAILS);
        $userIds = (clone $demoUsers)->pluck('id');

        $demoUsers->update([
            'desa' => 'Tukangkayu',
            'kecamatan' => 'Banyuwangi',
            'address' => 'Kelurahan Tukangkayu, Kecamatan Banyuwangi',
        ]);

        Product::whereIn('user_id', $userIds)->update([
            'desa' => 'Tukangkayu',
            'kecamatan' => 'Banyuwangi',
            'pickup_address' => 'Kelurahan Tukangkayu, Kecamatan Banyuwangi',
        ]);
    }
}
