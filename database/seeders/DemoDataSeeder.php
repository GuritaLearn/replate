<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Product;
use App\Models\Transaction;
use App\Models\BarterOffer;
use App\Models\PartnerProfile;
use App\Models\Notification;
use App\Models\Review;
use App\Models\PointHistory;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Carbon\Carbon;

class DemoDataSeeder extends Seeder
{
    private const DEMO_DESA = 'Bajulmati';
    private const DEMO_KECAMATAN = 'Wongsorejo';
    private const DEMO_ADDRESS = 'Desa Bajulmati, Kecamatan Wongsorejo';

    public function run(): void
    {
        // ============================================
        // USERS
        // ============================================

        $admin = User::firstOrCreate(
            ['email' => 'admin@replate.com'],
            [
                'name' => 'Admin BUMDes',
                'password' => Hash::make('password'),
                'role' => 'admin',
                'desa' => self::DEMO_DESA,
                'kecamatan' => self::DEMO_KECAMATAN,
                'address' => self::DEMO_ADDRESS,
                'email_verified_at' => now(),
            ]
        );

        $verifiedSeller = User::create([
            'name' => 'UMKM Olahan Pangan Bajulmati',
            'email' => 'seller@replate.com',
            'password' => Hash::make('password'),
            'role' => 'verified_seller',
            'desa' => self::DEMO_DESA,
            'kecamatan' => self::DEMO_KECAMATAN,
            'whatsapp_number' => '628987654321',
            'address' => self::DEMO_ADDRESS,
        ]);

        // Partners
        $partner1 = User::create([
            'name' => 'Pak Slamet (Peternak)',
            'email' => 'partner@replate.com',
            'password' => Hash::make('password'),
            'role' => 'partner',
            'desa' => self::DEMO_DESA,
            'kecamatan' => self::DEMO_KECAMATAN,
            'whatsapp_number' => '628111222333',
            'address' => self::DEMO_ADDRESS,
        ]);
        PartnerProfile::create([
            'user_id' => $partner1->id,
            'partner_type' => 'peternak',
            'capacity_description' => 'Ternak sapi 15 ekor, bisa terima max 50kg/minggu',
            'daily_capacity_kg' => 50,
            'today_received_kg' => 0,
            'is_active' => true,
        ]);

        $partner2 = User::create([
            'name' => 'Bu Rina (Kompos)',
            'email' => 'kompos@replate.com',
            'password' => Hash::make('password'),
            'role' => 'partner',
            'desa' => self::DEMO_DESA,
            'kecamatan' => self::DEMO_KECAMATAN,
            'whatsapp_number' => '628222333444',
            'address' => self::DEMO_ADDRESS,
        ]);
        PartnerProfile::create([
            'user_id' => $partner2->id,
            'partner_type' => 'kompos',
            'capacity_description' => 'Pengelola kompos skala desa, kapasitas 100kg/minggu',
            'daily_capacity_kg' => 100,
            'today_received_kg' => 0,
            'is_active' => true,
        ]);

        $partner3 = User::create([
            'name' => 'Mas Doni (Maggot BSF)',
            'email' => 'maggot@replate.com',
            'password' => Hash::make('password'),
            'role' => 'partner',
            'desa' => self::DEMO_DESA,
            'kecamatan' => self::DEMO_KECAMATAN,
            'whatsapp_number' => '628333444555',
            'address' => self::DEMO_ADDRESS,
        ]);
        PartnerProfile::create([
            'user_id' => $partner3->id,
            'partner_type' => 'maggot',
            'capacity_description' => 'Budidaya maggot BSF, butuh bahan organik 30kg/minggu',
            'daily_capacity_kg' => 30,
            'today_received_kg' => 0,
            'is_active' => true,
        ]);

        // Regular users
        $users = [];
        $userData = [
            ['name' => 'Warga Budiman', 'email' => 'user@replate.com'],
            ['name' => 'Ibu Sari', 'email' => 'sari@replate.com'],
            ['name' => 'Pak Joko', 'email' => 'joko@replate.com'],
            ['name' => 'Mbak Dewi', 'email' => 'dewi@replate.com'],
            ['name' => 'Warung Barokah', 'email' => 'barokah@replate.com'],
            ['name' => 'Katering Bu Ning', 'email' => 'ning@replate.com'],
            ['name' => 'Toko Roti Makmur', 'email' => 'roti@replate.com'],
            ['name' => 'Pak Hadi', 'email' => 'hadi@replate.com'],
            ['name' => 'Ibu Ratna', 'email' => 'ratna@replate.com'],
            ['name' => 'Minimarket Sejahtera', 'email' => 'sejahtera@replate.com'],
            ['name' => 'Pak Agus Tani', 'email' => 'agus@replate.com'],
            ['name' => 'Bu Endang', 'email' => 'endang@replate.com'],
            ['name' => 'Restoran Padang Bundo', 'email' => 'bundo@replate.com'],
            ['name' => 'Mas Rendi', 'email' => 'rendi@replate.com'],
            ['name' => 'Ibu Wati', 'email' => 'wati@replate.com'],
        ];

        foreach ($userData as $u) {
            $users[] = User::create([
                'name' => $u['name'],
                'email' => $u['email'],
                'password' => Hash::make('password'),
                'role' => 'user',
                'desa' => self::DEMO_DESA,
                'kecamatan' => self::DEMO_KECAMATAN,
                'address' => self::DEMO_ADDRESS,
                'whatsapp_number' => '6281' . rand(10000000, 99999999),
            ]);
        }

        // ============================================
        // PRODUK AKTIF
        // ============================================

        $activeProducts = [
            [
                'user' => $users[0], 'title' => 'Nasi Kotak Ayam Bakar',
                'description' => 'Sisa katering acara tadi siang, kondisi masih hangat, bersih, dan layak konsumsi. Dikemas dalam kotak makan higienis berisi nasi putih pulen dan ayam bakar utuh.',
                'category' => 'siap_santap', 'condition' => 'layak_konsumsi',
                'weight_grams' => 7500, 'quantity' => 25, 'unit' => 'kotak',
                'mode' => 'sell_and_barter', 'price' => 8000, 'barter' => 'Beras, telur, atau hasil kebun',
                'pickup_type' => 'rumah', 'pickup_address' => self::DEMO_ADDRESS,
                'pickup_notes' => 'Ambil sebelum jam 5 sore, ketuk pintu atau hubungi WhatsApp dulu',
                'hours' => 4,
            ],
            [
                'user' => $users[1], 'title' => 'Sayuran Layu Campur (Wortel, Bayam, Kangkung)',
                'description' => 'Sayuran sisa dagangan pasar tadi pagi. Kondisinya agak layu karena belum terjual, tetapi tidak busuk dan masih baik untuk ditumis atau dimasak sayur bening hari ini.',
                'category' => 'sayur', 'condition' => 'layak_olah',
                'weight_grams' => 3000, 'quantity' => 3, 'unit' => 'kg',
                'mode' => 'sell', 'price' => 3000, 'barter' => null,
                'pickup_type' => 'drop_point', 'pickup_address' => self::DEMO_ADDRESS,
                'pickup_notes' => 'Sudah dititipkan di posko sejak jam 10 pagi',
                'hours' => 72,
            ],
            [
                'user' => $users[4], 'title' => 'Nasi Putih Sisa Warung',
                'description' => 'Nasi putih sisa penjualan warung hari ini, masih bersih dan belum berbau basi. Khusus disalurkan sebagai pakan ternak atau bahan olahan kompos.',
                'category' => 'sisa_organik', 'condition' => 'layak_pakan_kompos',
                'weight_grams' => 5000, 'quantity' => 5, 'unit' => 'kg',
                'mode' => 'donate', 'price' => null, 'barter' => null,
                'pickup_type' => 'rumah', 'pickup_address' => self::DEMO_ADDRESS,
                'pickup_notes' => 'Langsung ambil di warung, buka sampai jam 8 malam',
                'hours' => 120,
            ],
            [
                'user' => $users[5], 'title' => 'Lauk Pauk Sisa Katering (Rendang & Sambal Goreng)',
                'description' => 'Lauk sisa katering acara aqiqah karena porsi berlebih. Baru dimasak 4 jam lalu, masih bersih dan layak santap. Terdiri dari rendang daging 2 kg dan sambal goreng kentang 1 kg.',
                'category' => 'siap_santap', 'condition' => 'layak_konsumsi',
                'weight_grams' => 4000, 'quantity' => 15, 'unit' => 'porsi',
                'mode' => 'sell_and_barter', 'price' => 6000, 'barter' => 'Beras 1 kg atau telur per porsi',
                'pickup_type' => 'rumah', 'pickup_address' => self::DEMO_ADDRESS,
                'pickup_notes' => 'Hubungi WhatsApp dulu sebelum datang, bisa diantar kalau dekat',
                'hours' => 4,
            ],
            [
                'user' => $users[6], 'title' => 'Roti Tawar dan Roti Manis Mendekati Kedaluwarsa',
                'description' => 'Stok roti toko yang tanggal kedaluwarsanya besok, masih empuk dan aman dikonsumsi hari ini. Terdiri dari 5 bungkus roti tawar dan 10 bungkus roti manis dalam kemasan utuh.',
                'category' => 'roti_kue', 'condition' => 'layak_konsumsi',
                'weight_grams' => 2500, 'quantity' => 15, 'unit' => 'bungkus',
                'mode' => 'sell', 'price' => 3000, 'barter' => null,
                'pickup_type' => 'rumah', 'pickup_address' => self::DEMO_ADDRESS,
                'pickup_notes' => 'Buka jam 7 pagi - 9 malam',
                'hours' => 24,
                'expired_at' => now()->addHours(24),
            ],
            [
                'user' => $users[2], 'title' => 'Singkong Segar Berlebih (Panen Kemarin)',
                'description' => 'Singkong hasil panen kebun yang berlebih dan tidak sempat terjual ke pasar. Baru dicabut kemarin sore, masih segar dan padat untuk direbus, digoreng, atau diolah jadi keripik.',
                'category' => 'bahan_pokok', 'condition' => 'layak_olah',
                'weight_grams' => 10000, 'quantity' => 10, 'unit' => 'kg',
                'mode' => 'barter', 'price' => null, 'barter' => 'Beras, gula, minyak goreng, atau telur',
                'pickup_type' => 'drop_point', 'pickup_address' => self::DEMO_ADDRESS,
                'pickup_notes' => 'Sudah dititipkan di posko sejak pagi ini',
                'hours' => 72,
            ],
            [
                'user' => $users[7], 'title' => 'Kulit Buah dan Ampas Tahu',
                'description' => 'Campuran kulit jeruk, kulit pisang, kulit mangga, dan ampas tahu sisa usaha warung. Khusus untuk bahan kompos atau pakan ternak dan maggot BSF, bukan untuk konsumsi manusia.',
                'category' => 'sisa_organik', 'condition' => 'layak_pakan_kompos',
                'weight_grams' => 6000, 'quantity' => 2, 'unit' => 'kg',
                'mode' => 'donate', 'price' => null, 'barter' => null,
                'pickup_type' => 'rumah', 'pickup_address' => self::DEMO_ADDRESS,
                'pickup_notes' => 'Ditaruh di depan pagar dalam plastik hitam',
                'hours' => 144,
            ],
            [
                'user' => $users[10], 'title' => 'Jagung Manis Berlebih (Panen Pagi)',
                'description' => 'Jagung manis hasil panen melimpah dari ladang warga. Baru dipetik tadi pagi, masih segar dan manis untuk direbus, dibakar, atau dimasak sayur.',
                'category' => 'sayur', 'condition' => 'layak_olah',
                'weight_grams' => 15000, 'quantity' => 15, 'unit' => 'kg',
                'mode' => 'sell_and_barter', 'price' => 5000, 'barter' => 'Beras, minyak goreng, gula, atau tepung',
                'pickup_type' => 'drop_point', 'pickup_address' => self::DEMO_ADDRESS,
                'pickup_notes' => 'Dititipkan jam 8 pagi, ambil sebelum sore',
                'hours' => 60,
            ],
            [
                'user' => $users[9], 'title' => 'Pisang dan Pepaya Terlalu Matang',
                'description' => 'Buah pisang dan pepaya sisa stok toko yang sudah sangat matang dan teksturnya lunak, namun belum busuk. Sangat cocok diolah menjadi selai, kue pisang, jus buah, atau campuran es buah.',
                'category' => 'buah', 'condition' => 'layak_olah',
                'weight_grams' => 4000, 'quantity' => 13, 'unit' => 'pcs',
                'mode' => 'sell', 'price' => 1500, 'barter' => null,
                'pickup_type' => 'rumah', 'pickup_address' => self::DEMO_ADDRESS,
                'pickup_notes' => 'Ambil di belakang toko, bilang ke kasir',
                'hours' => 48,
            ],
            [
                'user' => $users[12], 'title' => 'Lauk Masakan Padang Sisa (Gulai & Ayam Pop)',
                'description' => 'Lauk sisa jualan rumah makan Padang hari ini, terdiri dari gulai nangka dan ayam pop. Baru dimasak tadi pagi, bersih, dan masih layak disantap.',
                'category' => 'siap_santap', 'condition' => 'layak_konsumsi',
                'weight_grams' => 3000, 'quantity' => 10, 'unit' => 'porsi',
                'mode' => 'sell_and_barter', 'price' => 7000, 'barter' => 'Beras atau sayuran segar',
                'pickup_type' => 'rumah', 'pickup_address' => self::DEMO_ADDRESS,
                'pickup_notes' => 'Ambil sebelum jam 9 malam, rumah makan tutup jam 10',
                'hours' => 4,
            ],
            [
                'user' => $users[3], 'title' => 'Tempe dan Tahu Sisa Produksi (Agak Asam)',
                'description' => 'Tempe dan tahu sisa produksi dari pabrik langganan yang rasanya mulai sedikit asam, namun masih aman dan enak jika langsung digoreng garing atau dimasak bacem hari ini.',
                'category' => 'bahan_pokok', 'condition' => 'layak_olah',
                'weight_grams' => 3000, 'quantity' => 3, 'unit' => 'kg',
                'mode' => 'sell', 'price' => 4000, 'barter' => null,
                'pickup_type' => 'rumah', 'pickup_address' => self::DEMO_ADDRESS,
                'pickup_notes' => 'Hubungi WhatsApp dulu ya, kadang tidak di rumah',
                'hours' => 20,
            ],
            [
                'user' => $users[11], 'title' => 'Daun Pisang Segar Berlebih',
                'description' => 'Daun pisang dari kebun belakang yang jumlahnya terlalu banyak. Masih segar dan utuh, cocok untuk membungkus makanan, alas tumpeng, atau dijadikan bahan kompos.',
                'category' => 'sayur', 'condition' => 'layak_olah',
                'weight_grams' => 2000, 'quantity' => 50, 'unit' => 'pcs',
                'mode' => 'barter', 'price' => null, 'barter' => 'Apa saja hasil kebun',
                'pickup_type' => 'rumah', 'pickup_address' => self::DEMO_ADDRESS,
                'pickup_notes' => 'Langsung ambil di kebun belakang, bilang ke Bu Endang',
                'hours' => 72,
            ],
            [
                'user' => $users[9], 'title' => 'Biskuit dan Susu Kemasan Mendekati Kedaluwarsa',
                'description' => 'Stok minimarket yang mendekati batas kedaluwarsa 5 hari lagi. Kemasan masih tersegel rapat, tidak penyok, dan masih aman dikonsumsi.',
                'category' => 'makanan_kemasan', 'condition' => 'layak_konsumsi',
                'weight_grams' => 1500, 'quantity' => 6, 'unit' => 'bungkus',
                'mode' => 'sell', 'price' => 4000, 'barter' => null,
                'pickup_type' => 'drop_point', 'pickup_address' => self::DEMO_ADDRESS,
                'pickup_notes' => 'Dititipkan di Posko BUMDes Bajulmati',
                'hours' => 72,
                'expired_at' => now()->addDays(5),
            ],
            [
                'user' => $users[3], 'title' => 'Telur Ayam Berlebih dari Peternak',
                'description' => 'Telur ayam segar sisa stok pengiriman peternak desa. Kondisi cangkang utuh, tidak retak, dan layak dimasak untuk konsumsi sehari-hari.',
                'category' => 'daging_ikan_telur', 'condition' => 'layak_olah',
                'weight_grams' => 2000, 'quantity' => 2, 'unit' => 'kg',
                'mode' => 'sell_and_barter', 'price' => 18000, 'barter' => 'Beras atau sayur kebun',
                'pickup_type' => 'rumah', 'pickup_address' => self::DEMO_ADDRESS,
                'pickup_notes' => 'Ambil langsung di rumah, hubungi WhatsApp dulu',
                'hours' => 24,
            ],
        ];

        // Produk olahan pangan UMKM terverifikasi (penyelamatan bahan berlebih / terlalu matang)
        $olahanProducts = [
            [
                'user' => $verifiedSeller, 'title' => 'Sale Pisang Kepok Manis (Kemasan)',
                'description' => 'Sale pisang kepok olahan UMKM terverifikasi dari buah pisang warga yang sudah terlalu matang agar tidak terbuang busuk. Dikeringkan secara higienis tanpa pemanis buatan, kemasan tersegel rapi dengan izin PIRT desa.',
                'category' => 'olahan_umkm', 'condition' => 'layak_konsumsi',
                'weight_grams' => 2500, 'quantity' => 10, 'unit' => 'bungkus',
                'mode' => 'sell_and_barter', 'price' => 12000, 'barter' => 'Pisang kepok matang atau minyak goreng kemasan',
                'pickup_type' => 'rumah', 'pickup_address' => self::DEMO_ADDRESS,
                'pickup_notes' => 'Buka setiap hari jam 8 pagi - 5 sore, siap ambil di rumah produksi',
                'hours' => 336,
                'expired_at' => now()->addDays(21),
            ],
            [
                'user' => $verifiedSeller, 'title' => 'Selai Nanas Rumahan (Toples)',
                'description' => 'Selai nanas olahan dapur UMKM terverifikasi yang dibuat dari buah nanas terlalu matang dan sisa panen agar tidak membusuk. Dikemas dalam toples kaca tersegel rapat, cocok untuk olesan roti atau isian kue.',
                'category' => 'olahan_umkm', 'condition' => 'layak_konsumsi',
                'weight_grams' => 2000, 'quantity' => 8, 'unit' => 'pcs',
                'mode' => 'sell', 'price' => 15000, 'barter' => null,
                'pickup_type' => 'drop_point', 'pickup_address' => self::DEMO_ADDRESS,
                'pickup_notes' => 'Sudah dititipkan di Posko BUMDes, sebutkan nama ke petugas posko',
                'hours' => 336,
                'expired_at' => now()->addDays(28),
            ],
        ];

        foreach ($activeProducts as $p) {
            $timeoutAt = now()->addHours($p['hours']);
            $stage1At = now()->addHours((int)($p['hours'] * 0.75));

            Product::create([
                'user_id' => $p['user']->id,
                'title' => $p['title'],
                'description' => $p['description'],
                'photo' => 'dummy/placeholder.jpg',
                'category' => $p['category'],
                'condition' => $p['condition'],
                'weight_grams' => $p['weight_grams'],
                'quantity' => $p['quantity'],
                'unit' => $p['unit'],
                'transaction_mode' => $p['mode'],
                'price' => $p['price'],
                'barter_description' => $p['barter'],
                'desa' => $p['user']->desa,
                'kecamatan' => $p['user']->kecamatan,
                'pickup_type' => $p['pickup_type'],
                'pickup_address' => $p['pickup_address'],
                'pickup_notes' => $p['pickup_notes'],
                'timeout_at' => $timeoutAt,
                'timeout_stage1_at' => $stage1At,
                'expired_at' => $p['expired_at'] ?? null,
                'status' => 'active',
            ]);
        }

        foreach ($olahanProducts as $p) {
            Product::create([
                'user_id' => $p['user']->id,
                'title' => $p['title'],
                'description' => $p['description'],
                'photo' => 'dummy/placeholder.jpg',
                'category' => $p['category'],
                'condition' => $p['condition'],
                'weight_grams' => $p['weight_grams'],
                'quantity' => $p['quantity'],
                'unit' => $p['unit'],
                'transaction_mode' => $p['mode'],
                'price' => $p['price'],
                'barter_description' => $p['barter'],
                'desa' => $p['user']->desa,
                'kecamatan' => $p['user']->kecamatan,
                'pickup_type' => $p['pickup_type'],
                'pickup_address' => $p['pickup_address'],
                'pickup_notes' => $p['pickup_notes'],
                'timeout_at' => now()->addHours($p['hours']),
                'timeout_stage1_at' => now()->addHours((int)($p['hours'] * 0.75)),
                'expired_at' => $p['expired_at'] ?? null,
                'status' => 'active',
            ]);
        }

        // ============================================
        // TRANSAKSI SELESAI — riwayat historis & ulasan
        // ============================================

        $completedData = [
            // UMKM Olahan Pangan Bajulmati (Verified Seller - seller@replate.com)
            ['buyer' => $users[2], 'seller' => $verifiedSeller, 'type' => 'sale', 'title' => 'Sale Pisang Kepok Manis', 'category' => 'olahan_umkm', 'condition' => 'layak_konsumsi', 'weight' => 1500, 'qty' => 5, 'unit' => 'bungkus', 'price' => 10000, 'days_ago' => 20, 'rating' => 5, 'comment' => 'Sale pisangnya manis alami, tidak gosong, dan kemasannya rapi tersegel. Anak-anak di rumah suka sekali.'],
            ['buyer' => $users[0], 'seller' => $verifiedSeller, 'type' => 'sale', 'title' => 'Selai Nanas Rumahan', 'category' => 'olahan_umkm', 'condition' => 'layak_konsumsi', 'weight' => 1200, 'qty' => 3, 'unit' => 'pcs', 'price' => 14000, 'days_ago' => 15, 'rating' => 5, 'comment' => 'Selai nanasnya wangi alami tanpa pemanis buatan. Sangat layak dicoba untuk sarapan roti.'],
            ['buyer' => $users[3], 'seller' => $verifiedSeller, 'type' => 'sale', 'title' => 'Abon Ayam Kampung (100g)', 'category' => 'olahan_umkm', 'condition' => 'layak_konsumsi', 'weight' => 1000, 'qty' => 2, 'unit' => 'bungkus', 'price' => 25000, 'days_ago' => 10, 'rating' => 4, 'comment' => 'Abon gurih dan kering sempurna. Pengambilan di posko juga sangat praktis.'],
            ['buyer' => $users[7], 'seller' => $verifiedSeller, 'type' => 'sale', 'title' => 'Dodol Pisang Matang Tradisional', 'category' => 'olahan_umkm', 'condition' => 'layak_konsumsi', 'weight' => 1000, 'qty' => 4, 'unit' => 'bungkus', 'price' => 10000, 'days_ago' => 6, 'rating' => 5, 'comment' => 'Rasanya legit dan bersih pengemasannya. Pasti pesan lagi kalau ada produksi baru.'],
            ['buyer' => $users[8], 'seller' => $verifiedSeller, 'type' => 'sale', 'title' => 'Bolu Pisang Kukus Rumahan', 'category' => 'olahan_umkm', 'condition' => 'layak_konsumsi', 'weight' => 1500, 'qty' => 3, 'unit' => 'kotak', 'price' => 15000, 'days_ago' => 2, 'rating' => 5, 'comment' => 'Bolunya lembut, porsi pas, dan penjual sangat responsif!'],

            // Warga Budiman (user@replate.com)
            ['buyer' => $users[1], 'seller' => $users[0], 'type' => 'sale', 'title' => 'Nasi Gudeg Sisa Hajatan', 'category' => 'siap_santap', 'condition' => 'layak_konsumsi', 'weight' => 3000, 'qty' => 12, 'unit' => 'porsi', 'price' => 5000, 'days_ago' => 30, 'rating' => 5, 'comment' => 'Gudegnya masih lezat dan ayamnya empuk. Porsi berlimpah, keluarga di rumah senang sekali.'],
            ['buyer' => $users[10], 'seller' => $users[0], 'type' => 'barter', 'title' => 'Buah Mangga Manalagi Kebun', 'category' => 'buah', 'condition' => 'layak_konsumsi', 'weight' => 4000, 'qty' => 4, 'unit' => 'kg', 'price' => null, 'days_ago' => 14, 'rating' => 5, 'comment' => 'Mangganya manis legit, segar baru dipetik dari pohon. Barter yang sangat menyenangkan!'],
            ['buyer' => $users[4], 'seller' => $users[0], 'type' => 'sale', 'title' => 'Pisang Raja Matang Pohon', 'category' => 'buah', 'condition' => 'layak_konsumsi', 'weight' => 3500, 'qty' => 2, 'unit' => 'sisir', 'price' => 9000, 'days_ago' => 4, 'rating' => 4, 'comment' => 'Pisang manis dan mulus, pas untuk pisang goreng sore hari. Komunikasi lewat WhatsApp sangat lancar.'],

            // Katering Bu Ning (ning@replate.com)
            ['buyer' => $users[3], 'seller' => $users[5], 'type' => 'sale', 'title' => 'Sayur Lodeh Sisa Katering', 'category' => 'siap_santap', 'condition' => 'layak_konsumsi', 'weight' => 2000, 'qty' => 8, 'unit' => 'porsi', 'price' => 3000, 'days_ago' => 28, 'rating' => 5, 'comment' => 'Sayur lodeh gurih sedap, masih hangat waktu dijemput. Bu Ning ramah sekali.'],
            ['buyer' => $users[14], 'seller' => $users[5], 'type' => 'sale', 'title' => 'Opor Ayam Sisa Lebaran', 'category' => 'siap_santap', 'condition' => 'layak_konsumsi', 'weight' => 2000, 'qty' => 8, 'unit' => 'porsi', 'price' => 4000, 'days_ago' => 18, 'rating' => 4, 'comment' => 'Ayamnya empuk dan bumbu meresap. Berkah sekali ada platform Replate ini.'],
            ['buyer' => $users[1], 'seller' => $users[5], 'type' => 'sale', 'title' => 'Nasi Tumpeng Mini Sisa Syukuran', 'category' => 'siap_santap', 'condition' => 'layak_konsumsi', 'weight' => 3500, 'qty' => 7, 'unit' => 'porsi', 'price' => 6000, 'days_ago' => 7, 'rating' => 5, 'comment' => 'Lauk pauk lengkap, higienis dan porsi melimpah. Katering Bu Ning selalu memuaskan!'],

            // Warung Barokah (barokah@replate.com)
            ['buyer' => $users[2], 'seller' => $users[4], 'type' => 'barter', 'title' => 'Nasi Kuning Sisa Warung', 'category' => 'siap_santap', 'condition' => 'layak_konsumsi', 'weight' => 2500, 'qty' => 10, 'unit' => 'porsi', 'price' => null, 'days_ago' => 22, 'rating' => 4, 'comment' => 'Nasi kuning wangi dan lauk sambal goreng tempenya mantap.'],
            ['buyer' => $users[11], 'seller' => $users[4], 'type' => 'sale', 'title' => 'Sayur Asem dan Tempe Goreng Lengkap', 'category' => 'siap_santap', 'condition' => 'layak_konsumsi', 'weight' => 2000, 'qty' => 5, 'unit' => 'porsi', 'price' => 2500, 'days_ago' => 11, 'rating' => 5, 'comment' => 'Segar banget sayur asemnya, cocok buat makan siang bersama tetangga.'],
            ['buyer' => $users[9], 'seller' => $users[4], 'type' => 'sale', 'title' => 'Soto Ayam Kuah Bening Sisa Siang', 'category' => 'siap_santap', 'condition' => 'layak_konsumsi', 'weight' => 2500, 'qty' => 6, 'unit' => 'porsi', 'price' => 3000, 'days_ago' => 3, 'rating' => 3, 'comment' => 'Rasa enak dan gurih, tapi pas dijemput bungkus kuahnya agak bocor sedikit. Tapi tetap oke.'],

            // Toko Roti Makmur (roti@replate.com)
            ['buyer' => $users[7], 'seller' => $users[6], 'type' => 'sale', 'title' => 'Roti Tawar Mendekati Kedaluwarsa', 'category' => 'roti_kue', 'condition' => 'layak_konsumsi', 'weight' => 1500, 'qty' => 5, 'unit' => 'bungkus', 'price' => 2000, 'days_ago' => 25, 'rating' => 5, 'comment' => 'Roti masih sangat lembut, langsung dibikin roti bakar keju sama anak-anak.'],
            ['buyer' => $users[13], 'seller' => $users[6], 'type' => 'donation', 'title' => 'Kue Kering Sisa Etalase Toko', 'category' => 'roti_kue', 'condition' => 'layak_konsumsi', 'weight' => 1000, 'qty' => 10, 'unit' => 'bungkus', 'price' => null, 'days_ago' => 12, 'rating' => 5, 'comment' => 'Terima kasih banyak atas donasinya, kuenya enak dan masih renyah.'],
            ['buyer' => $users[0], 'seller' => $users[6], 'type' => 'sale', 'title' => 'Roti Manis Aneka Rasa (Cokelat & Keju)', 'category' => 'roti_kue', 'condition' => 'layak_konsumsi', 'weight' => 1200, 'qty' => 8, 'unit' => 'pcs', 'price' => 2000, 'days_ago' => 5, 'rating' => 4, 'comment' => 'Kualitas roti Makmur memang tidak diragukan, harga sangat bersahabat.'],

            // Restoran Padang Bundo (bundo@replate.com)
            ['buyer' => $users[8], 'seller' => $users[12], 'type' => 'sale', 'title' => 'Dendeng dan Rendang Sisa Rumah Makan', 'category' => 'siap_santap', 'condition' => 'layak_konsumsi', 'weight' => 1500, 'qty' => 6, 'unit' => 'porsi', 'price' => 6000, 'days_ago' => 19, 'rating' => 5, 'comment' => 'Rendangnya mantap luar biasa, rempah Minang asli terasa banget.'],
            ['buyer' => $users[3], 'seller' => $users[12], 'type' => 'sale', 'title' => 'Gulai Cincang dan Sambal Ijo', 'category' => 'siap_santap', 'condition' => 'layak_konsumsi', 'weight' => 1800, 'qty' => 5, 'unit' => 'porsi', 'price' => 5000, 'days_ago' => 8, 'rating' => 5, 'comment' => 'Porsi banyak, sambal ijonya juara. Sangat bermanfaat daripada terbuang percuma.'],

            // Pengguna Komunitas Lainnya
            ['buyer' => $users[10], 'seller' => $users[1], 'type' => 'barter', 'title' => 'Sayuran Layu (Kangkung & Bayam)', 'category' => 'sayur', 'condition' => 'layak_olah', 'weight' => 2000, 'qty' => 2, 'unit' => 'kg', 'price' => null, 'days_ago' => 20, 'rating' => 4, 'comment' => 'Sayuran masih bisa dipilah dan dimasak tumis enak. Hemat belanja dapur.'],
            ['buyer' => $users[11], 'seller' => $users[9], 'type' => 'donation', 'title' => 'Buah Pisang Terlalu Matang', 'category' => 'buah', 'condition' => 'layak_olah', 'weight' => 3000, 'qty' => 5, 'unit' => 'kg', 'price' => null, 'days_ago' => 16, 'rating' => 5, 'comment' => 'Dibuat bolu pisang kukus hasilnya lembut dan manis alami. Terima kasih!'],
            ['buyer' => $users[3], 'seller' => $users[7], 'type' => 'sale', 'title' => 'Ampas Kelapa dan Ampas Tahu', 'category' => 'sisa_organik', 'condition' => 'layak_pakan_kompos', 'weight' => 4000, 'qty' => 4, 'unit' => 'kg', 'price' => 1500, 'days_ago' => 13, 'rating' => 4, 'comment' => 'Bagus sekali untuk tambahan pakan ayam kampung saya.'],
            ['buyer' => $users[0], 'seller' => $users[10], 'type' => 'barter', 'title' => 'Jagung Rebus Berlebih', 'category' => 'sayur', 'condition' => 'layak_konsumsi', 'weight' => 5000, 'qty' => 20, 'unit' => 'pcs', 'price' => null, 'days_ago' => 9, 'rating' => 5, 'comment' => 'Jagungnya manis dan pulen. Barter dengan beras ketan berjalan lancar.'],

            // Penyaluran ke Mitra (tanpa ulasan karena mitra ternak/kompos/maggot)
            ['buyer' => $partner1, 'seller' => $users[4], 'type' => 'partner_transfer', 'title' => 'Sisa Nasi Warung (Mulai Basi)', 'category' => 'sisa_organik', 'condition' => 'layak_pakan_kompos', 'weight' => 8000, 'qty' => 8, 'unit' => 'kg', 'price' => null, 'days_ago' => 17],
            ['buyer' => $partner2, 'seller' => $users[0], 'type' => 'partner_transfer', 'title' => 'Kulit Buah Campur', 'category' => 'sisa_organik', 'condition' => 'layak_pakan_kompos', 'weight' => 5000, 'qty' => 5, 'unit' => 'kg', 'price' => null, 'days_ago' => 15],
            ['buyer' => $partner3, 'seller' => $users[8], 'type' => 'partner_transfer', 'title' => 'Sisa Sayuran Mulai Membusuk', 'category' => 'sisa_organik', 'condition' => 'layak_pakan_kompos', 'weight' => 6000, 'qty' => 6, 'unit' => 'kg', 'price' => null, 'days_ago' => 6],
        ];

        foreach ($completedData as $t) {
            $createdAt = now()->subDays($t['days_ago']);
            $completedAt = $createdAt->copy()->addHours(rand(1, 24));
            $unitPrice = $t['price'];
            $totalPrice = $unitPrice ? ($unitPrice * $t['qty']) : null;

            $product = Product::create([
                'user_id' => $t['seller']->id,
                'title' => $t['title'],
                'description' => 'Produk pangan berlebih ini telah berhasil disalurkan dan dimanfaatkan kembali melalui platform Replate.',
                'photo' => 'dummy/placeholder.jpg',
                'category' => $t['category'] ?? ($t['type'] === 'partner_transfer' ? 'sisa_organik' : 'sayur'),
                'condition' => $t['condition'] ?? ($t['type'] === 'partner_transfer' ? 'layak_pakan_kompos' : 'layak_konsumsi'),
                'weight_grams' => $t['weight'],
                'quantity' => $t['qty'],
                'unit' => $t['unit'],
                'transaction_mode' => $t['type'] === 'sale' ? 'sell' : ($t['type'] === 'barter' ? 'barter' : 'donate'),
                'price' => $unitPrice,
                'desa' => $t['seller']->desa,
                'kecamatan' => $t['seller']->kecamatan,
                'pickup_type' => 'rumah',
                'pickup_address' => $t['seller']->address,
                'timeout_at' => $createdAt->copy()->addHours(48),
                'timeout_stage1_at' => $createdAt->copy()->addHours(36),
                'status' => $t['type'] === 'partner_transfer' ? 'transferred' : ($t['type'] === 'donation' ? 'donated' : ($t['type'] === 'barter' ? 'bartered' : 'sold')),
                'created_at' => $createdAt,
                'updated_at' => $completedAt,
            ]);

            $tx = Transaction::create([
                'product_id' => $product->id,
                'buyer_id' => $t['buyer']->id,
                'seller_id' => $t['seller']->id,
                'type' => $t['type'],
                'status' => 'completed',
                'price' => $totalPrice,
                'quantity' => $t['qty'],
                'weight_grams' => $t['weight'],
                'barter_notes' => $t['type'] === 'barter' ? 'Sepakat tukar dengan hasil kebun' : null,
                'partner_id' => $t['type'] === 'partner_transfer' ? $t['buyer']->id : null,
                'completed_at' => $completedAt,
                'created_at' => $createdAt,
                'updated_at' => $completedAt,
            ]);

            // Review for completed sale/barter/donation
            if (in_array($t['type'], ['sale', 'barter', 'donation'])) {
                $rating = $t['rating'] ?? rand(4, 5);
                $comment = $t['comment'] ?? 'Pelayanan cepat, kondisi produk baik dan sangat membantu mengurangi food waste.';

                Review::create([
                    'transaction_id' => $tx->id,
                    'reviewer_id' => $t['buyer']->id,
                    'reviewee_id' => $t['seller']->id,
                    'rating' => $rating,
                    'comment' => $comment,
                    'created_at' => $createdAt->copy()->addHours(rand(2, 24)),
                ]);
            }

            // Award Points
            $points = PointHistory::calculatePoints($product);
            PointHistory::awardPoints(
                $t['seller'],
                $points,
                "Produk \"{$product->title}\" tersalurkan",
                $t['type'] === 'partner_transfer' ? 'earned_partner' : ($t['type'] === 'donation' ? 'earned_donate' : 'earned_sell'),
                $tx
            );
        }

        // ============================================
        // TUGAS MITRA AKTIF (PENDING PICKUP)
        // ============================================

        $partnerProduct1 = Product::create([
            'user_id' => $users[0]->id,
            'title' => 'Sisa Olahan Dapur & Nasi Pagi (15kg)',
            'description' => 'Sisa produksi dapur pagi hari, bersih dalam ember tertutup. Cocok untuk pakan ternak / maggot.',
            'photo' => 'dummy/placeholder.jpg',
            'category' => 'sisa_organik',
            'condition' => 'layak_pakan_kompos',
            'weight_grams' => 15000,
            'quantity' => 15,
            'unit' => 'kg',
            'transaction_mode' => 'donate',
            'desa' => $users[0]->desa,
            'kecamatan' => $users[0]->kecamatan,
            'pickup_type' => 'rumah',
            'pickup_address' => $users[0]->address,
            'pickup_notes' => 'Ember ditaruh di samping garasi, tolong embernya dikembalikan ya pak.',
            'status' => 'dialihkan_ke_mitra',
            'timeout_at' => now()->subHours(2),
        ]);

        Transaction::create([
            'product_id' => $partnerProduct1->id,
            'buyer_id' => $partner1->id,
            'seller_id' => $users[0]->id,
            'partner_id' => $partner1->id,
            'type' => 'partner_transfer',
            'status' => 'pending',
            'notes' => 'Alih fungsi otomatis ke Peternak (15kg)',
            'created_at' => now()->subHours(2),
        ]);

        $partnerProduct2 = Product::create([
            'user_id' => $users[5]->id,
            'title' => 'Sisa Sayur & Kulit Buah Katering (20kg)',
            'description' => 'Sisa sayuran dan kulit buah kupasan katering. Cocok untuk bahan kompos.',
            'photo' => 'dummy/placeholder.jpg',
            'category' => 'sisa_organik',
            'condition' => 'layak_pakan_kompos',
            'weight_grams' => 20000,
            'quantity' => 20,
            'unit' => 'kg',
            'transaction_mode' => 'donate',
            'desa' => $users[5]->desa,
            'kecamatan' => $users[5]->kecamatan,
            'pickup_type' => 'rumah',
            'pickup_address' => $users[5]->address,
            'pickup_notes' => 'Di dalam karung goni di teras samping.',
            'status' => 'dialihkan_ke_mitra',
            'timeout_at' => now()->subHours(1),
        ]);

        Transaction::create([
            'product_id' => $partnerProduct2->id,
            'buyer_id' => $partner2->id,
            'seller_id' => $users[5]->id,
            'partner_id' => $partner2->id,
            'type' => 'partner_transfer',
            'status' => 'pending',
            'notes' => 'Alih fungsi otomatis ke Pengelola Kompos (20kg)',
            'created_at' => now()->subHours(1),
        ]);

        // ============================================
        // VERIFIKASI PENJUAL (ADMIN VERIFICATIONS)
        // ============================================

        \App\Models\SellerVerification::create([
            'user_id' => $users[4]->id, // Warung Barokah
            'document_type' => \App\Enums\DocumentType::NIB,
            'document_photo' => 'dummy/nib_sample.jpg',
            'production_photo' => 'dummy/dapur_sample.jpg',
            'status' => \App\Enums\VerificationStatus::PENDING,
            'admin_notes' => 'Pengajuan verifikasi dapur UMKM Warung Barokah.',
        ]);

        \App\Models\SellerVerification::create([
            'user_id' => $verifiedSeller->id,
            'document_type' => \App\Enums\DocumentType::PIRT,
            'document_photo' => 'dummy/pirt_sample.jpg',
            'production_photo' => 'dummy/dapur_sample.jpg',
            'status' => \App\Enums\VerificationStatus::APPROVED,
            'admin_notes' => 'Disetujui. Dokumen dan dapur higienis.',
        ]);

        // ============================================
        // LAPORAN / DISPUTE (ADMIN REPORTS)
        // ============================================

        \App\Models\Report::create([
            'reporter_id' => $users[1]->id,
            'product_id' => $activeProductList[0]->id ?? $product->id,
            'reason' => \App\Enums\ReportReason::TIDAK_SESUAI_FOTO,
            'description' => 'Keterangan porsi dan foto di deskripsi agak berbeda dengan aslinya.',
            'status' => \App\Enums\ReportStatus::PENDING,
        ]);

        // ============================================
        // BARTER OFFERS
        // ============================================

        $barterProducts = Product::where('status', 'active')
            ->whereIn('transaction_mode', ['barter', 'sell_and_barter'])
            ->get();

        if ($barterProducts->count() >= 2) {
            BarterOffer::create([
                'product_id' => $barterProducts[0]->id,
                'offerer_id' => $users[3]->id,
                'offer_description' => 'Saya punya telur ayam kampung 2 kg, mau tukar dengan nasi kotak ini. Telur baru dari kandang tadi pagi.',
                'status' => 'pending',
            ]);

            BarterOffer::create([
                'product_id' => $barterProducts[0]->id,
                'offerer_id' => $users[8]->id,
                'offer_description' => 'Bisa tukar dengan beras 3 kg? Beras IR64 baru giling minggu lalu.',
                'status' => 'pending',
            ]);

            BarterOffer::create([
                'product_id' => $barterProducts[1]->id,
                'offerer_id' => $users[13]->id,
                'offer_description' => 'Mau tukar dengan singkong 5 kg dari kebun saya. Singkong segar, baru dicabut.',
                'status' => 'pending',
            ]);
        }

        // ============================================
        // TRANSAKSI PENDING & TRANSAKSI SIAP DIULAS
        // ============================================

        $activeProductList = Product::where('status', 'active')->get();
        if ($activeProductList->count() >= 2) {
            Transaction::create([
                'product_id' => $activeProductList[1]->id,
                'buyer_id' => $users[7]->id,
                'seller_id' => $activeProductList[1]->user_id,
                'type' => 'sale',
                'status' => 'pending',
                'price' => $activeProductList[1]->price,
                'quantity' => 1,
            ]);
        }

        // Transaksi Selesai yang Belum Diulas (untuk testing flow 'Beri Ulasan' oleh user@replate.com)
        $unreviewedProduct = Product::create([
            'user_id' => $verifiedSeller->id,
            'title' => 'Keripik Singkong Balado UMKM (500g)',
            'description' => 'Keripik singkong balado olahan UMKM terverifikasi dari hasil panen singkong berlebih warga. Kemasan tersegel rapi, renyah, dan layak konsumsi.',
            'photo' => 'dummy/placeholder.jpg',
            'category' => 'olahan_umkm',
            'condition' => 'layak_konsumsi',
            'weight_grams' => 500,
            'quantity' => 1,
            'unit' => 'bungkus',
            'transaction_mode' => 'sell',
            'price' => 10000,
            'desa' => $verifiedSeller->desa,
            'kecamatan' => $verifiedSeller->kecamatan,
            'pickup_type' => 'rumah',
            'pickup_address' => $verifiedSeller->address,
            'timeout_at' => now()->addHours(48),
            'timeout_stage1_at' => now()->addHours(36),
            'expired_at' => now()->addDays(20),
            'status' => 'sold',
            'created_at' => now()->subDays(1),
        ]);

        Transaction::create([
            'product_id' => $unreviewedProduct->id,
            'buyer_id' => $users[0]->id, // Warga Budiman (user@replate.com)
            'seller_id' => $verifiedSeller->id,
            'type' => 'sale',
            'status' => 'completed',
            'price' => 10000,
            'quantity' => 1,
            'weight_grams' => 500,
            'completed_at' => now()->subHours(2),
            'created_at' => now()->subDays(1),
            'updated_at' => now()->subHours(2),
        ]);

        // ============================================
        // NOTIFIKASI
        // ============================================

        Notification::create([
            'user_id' => $users[0]->id,
            'title' => 'Tawaran barter masuk!',
            'message' => 'Mbak Dewi menawarkan 2kg telur untuk Nasi Kotak Anda.',
            'type' => 'barter_offer',
            'is_read' => false,
        ]);

        Notification::create([
            'user_id' => $users[0]->id,
            'title' => 'Produk mendekati batas waktu',
            'message' => 'Produk "Nasi Kotak Ayam Bakar" mendekati batas waktu tayang.',
            'type' => 'timeout',
            'is_read' => false,
        ]);

        Notification::create([
            'user_id' => $users[5]->id,
            'title' => 'Transaksi selesai!',
            'message' => 'Pembeli telah menerima "Opor Ayam Sisa Lebaran".',
            'type' => 'transaction',
            'is_read' => true,
        ]);

        Notification::create([
            'user_id' => $partner1->id,
            'title' => 'Tugas Penjemputan Baru',
            'message' => 'Ada penugasan baru: "Sisa Olahan Dapur & Nasi Pagi" (15kg) di Dusun Krajan.',
            'type' => 'partner_transfer',
            'is_read' => false,
        ]);

        $this->command->info('Seeder selesai!');
        $this->command->info('20 users, 16 produk, 17 transaksi, 3 barter offers, reviews & poin lengkap');
        $this->command->info('Login: admin@replate.com / user@replate.com / partner@replate.com / seller@replate.com');
        $this->command->info('Password semua: password');
    }
}