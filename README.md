# 🍱 Replate

Platform redistribusi pangan berbasis komunitas untuk menyelamatkan surplus pangan sebelum terbuang sia-sia — menghubungkan warga, UMKM, dan mitra pengolah (kompos, pakan ternak, bank pangan) di tingkat desa.

---

## Fitur

- **Mode Transaksi Fleksibel** — Jual, Barter, dan Donasi dalam satu platform
- **Smart Lifecycle Produk** — Produk otomatis turun harga → jalur donasi → dialihkan ke mitra kompos/pakan
- **Sistem Peran Bertingkat** — User, Verified Seller, Mitra/Partner, Admin BUMDes
- **RePoin & Gamifikasi** — Poin reward untuk mendorong penyelamatan dan donasi pangan
- **Sistem Dispute** — Penanganan barang basi/rusak dengan tiket drop-off otomatis ke BUMDes
- **Chat Real-time** — Komunikasi langsung antara pembeli dan penjual via WebSocket
- **Verifikasi Penjual** — Proses KYC untuk penjual produk olahan (UMKM terverifikasi)
- **Google SSO** — Login cepat dengan akun Google
- **Dashboard Impact** — Statistik dampak lingkungan (CO₂, berat terselamatkan, porsi makan)

---

## Tech Stack

| Layer | Teknologi |
| :--- | :--- |
| Backend | Laravel 11, PHP 8.3+ |
| Frontend | React 18 (JSX), Inertia.js v2 |
| Styling | TailwindCSS v3 |
| Build Tool | Vite |
| WebSocket | Laravel Reverb |
| Auth | Laravel Breeze + Socialite (Google SSO) |
| Database | SQLite (dev) / MySQL (production) |
