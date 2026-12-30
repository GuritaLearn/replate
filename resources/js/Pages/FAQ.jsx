import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import { ChevronDown, ArrowLeft, HelpCircle } from 'lucide-react';
import NavbarLayout from '@/Layouts/NavbarLayout';

function FAQItem({ question, answer }) {
    const [open, setOpen] = useState(false);
    return (
        <div className="border-b border-gray-100 last:border-0">
            <button
                onClick={() => setOpen(!open)}
                className="w-full flex items-center justify-between py-5 text-left"
            >
                <span className="text-sm sm:text-base font-bold text-gray-900 pr-4">{question}</span>
                <ChevronDown
                    size={18}
                    className={`text-gray-400 flex-shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
                />
            </button>
            {open && (
                <div className="pb-5 -mt-2">
                    <p className="text-sm text-gray-600 leading-relaxed">{answer}</p>
                </div>
            )}
        </div>
    );
}

const faqData = [
    {
        category: 'Umum & Konsep',
        items: [
            {
                question: 'Apa itu Replate?',
                answer: 'Replate adalah marketplace untuk membeli, menawarkan, membarter, atau mendonasikan pangan berlebih.',
            },
            {
                question: 'Siapa saja yang bisa menggunakan Replate?',
                answer: 'Warga dan pelaku usaha di Banyuwangi dapat menggunakan marketplace. Mitra pengolah yang terdaftar juga dapat menerima pengajuan pengalihan produk.',
            },
            {
                question: 'Apakah aplikasi Replate memungut biaya?',
                answer: 'Replate tidak memproses pembayaran di aplikasi. Pembeli dan penjual menyepakati pembayaran serta serah terima secara langsung.',
            },
        ],
    },
    {
        category: 'Jual-Beli & Pembelian Parsial',
        items: [
            {
                question: 'Bagaimana cara membeli produk di Replate?',
                answer: 'Buka menu Marketplace, pilih produk yang Anda inginkan, tentukan jumlah kuantitas pembelian (jika stok lebih dari 1), lalu klik tombol "Beli". Pesanan akan masuk ke penjual untuk dikonfirmasi.',
            },
            {
                question: 'Apakah saya bisa membeli sebagian jumlah produk saja (parsial)?',
                answer: 'Ya! Untuk produk dengan stok lebih dari 1 (misal 5 kg beras atau 10 porsi roti), pembeli bebas memilih jumlah yang ingin dibeli dengan tombol (+) dan (-). Sisa stok akan tetap tayang di marketplace untuk pembeli lain.',
            },
            {
                question: 'Bagaimana metode pembayaran dan pengambilan barang?',
                answer: 'Pembayaran dilakukan secara langsung (COD tunai atau QRIS penjual) saat serah terima barang. Lokasi pengambilan dapat berupa COD di alamat penjual atau diantar penjual sesuai opsi penjemputan yang dicantumkan.',
            },
            {
                question: 'Kapan transaksi dinyatakan selesai?',
                answer: 'Setelah pembeli menerima makanan dan mengecek kondisinya, pembeli menekan tombol "Konfirmasi Terima Pesanan" di halaman detail transaksi. Sistem akan mencatat transaksi selesai dan memberikan RePoin ke penjual.',
            },
        ],
    },
    {
        category: 'Donasi & Barter',
        items: [
            {
                question: 'Bagaimana cara mengklaim donasi makanan?',
                answer: 'Produk berlabel donasi gratis dapat diklaim langsung di marketplace dengan batas maksimal 2 klaim donasi per akun per hari agar pembagian pangan lebih merata. Anda bisa memilih jumlah unit donasi yang diambil, lalu menunggu konfirmasi serah terima dengan pendonor.',
            },
            {
                question: 'Bagaimana alur barter hasil bumi di Replate?',
                answer: 'Pada produk berlabel "Barter" atau "Jual & Barter", klik tombol "Ajukan Barter", tentukan barang yang Anda tawarkan (misal: 2 sisir pisang ditukar 1 kg cabai). Penjual dapat menerima, menolak, atau bernegosiasi via fitur Chat.',
            },
            {
                question: 'Apa yang terjadi jika tawaran barter ditolak?',
                answer: 'Jika tawaran barter ditolak, produk akan kembali aktif di marketplace sehingga pengguna lain dapat mengajukan penawaran baru.',
            },
        ],
    },
    {
        category: 'Sistem RePoin & Reputasi Komunitas',
        items: [
            {
                question: 'Apa itu RePoin dan bagaimana perhitungannya?',
                answer: 'RePoin adalah skor apresiasi dan reputasi komunitas yang otomatis didapatkan penjual/pendonor setiap berhasil menyelamatkan makanan. Formula perolehan: Layak Konsumsi Langsung = 3 poin/kg, Layak Konsumsi Perlu Dimasak/Diolah = 2 poin/kg, Pakan Hewan/Kompos = 1 poin/kg.',
            },
            {
                question: 'Kapan skor RePoin bertambah?',
                answer: 'RePoin otomatis masuk ke akun Anda sesaat setelah pihak penerima (pembeli/penerima donasi/mitra) menekan konfirmasi penerimaan barang fisik.',
            },
            {
                question: 'Apa kegunaan RePoin di Replate?',
                answer: 'RePoin berfungsi sebagai indikator kepercayaan dan kontribusi warga (tidak ditukar barang maupun uang tunai). Total RePoin, Level Komunitas, dan lencana tampil di kartu produk Marketplace serta halaman profil penjual untuk membangun kredibilitas.',
            },
        ],
    },
    {
        category: 'Timeout & Mitra Pengolah Desa',
        items: [
            {
                question: 'Apa yang terjadi pada produk yang belum terjual?',
                answer: 'Saat 75% durasi tayang terlewati, harga produk jual yang belum laku turun 25%. Ketika durasi habis, produk jual atau barter langsung dialihkan ke mitra pengolah sesuai kategori dan kuota (tidak berubah menjadi donasi gratis). Khusus produk yang memang dipasang sebagai Donasi, tersedia jendela klaim tambahan sebelum dialihkan ke mitra.',
            },
            {
                question: 'Siapa itu Mitra Pengolah dan apa tugasnya?',
                answer: 'Mitra Pengolah adalah akun yang dapat menerima pengajuan pengalihan produk sesuai kategori. Pengambilan dan penanganan produk perlu dikonfirmasi oleh pihak yang terlibat.',
            },
        ],
    },
    {
        category: 'Kualitas & Penanganan Sengketa (Dispute)',
        items: [
            {
                question: 'Bagaimana jika makanan yang diterima ternyata basi / rusak?',
                answer: 'Jika transaksi sudah dikonfirmasi penjual, pembeli dapat memilih Laporkan Basi / Sengketa di halaman detail transaksi. Sistem membuat tiket Drop-Off BUMDes. Pengalihan ke mitra aktif bergantung pada ketersediaan mitra.',
            },
            {
                question: 'Bagaimana cara menjadi Penjual Olahan Terverifikasi (UMKM)?',
                answer: 'Warga yang ingin menjual produk olahan pangan konsumsi manusia (seperti keripik, selai, kue, atau abon) dapat mengajukan verifikasi di menu "Daftar Penjual Olahan" dengan melampirkan foto tempat produksi dan izin PIRT/rekomendasi desa. Produk kompos atau pakan hewan tidak memerlukan verifikasi PIRT.',
            },
            {
                question: 'Siapa yang bertanggung jawab atas kualitas makanan yang dijual?',
                answer: 'Penjual sepenuhnya bertanggung jawab atas keakuratan deskripsi produk dan kondisi pangan yang ditawarkan. Replate menyediakan mekanisme pelaporan sengketa sebagai jaring pengaman, namun tidak berperan sebagai perantara keuangan maupun penjamin kualitas pihak ketiga.',
            },
        ],
    },
    {
        category: 'Menjadi Mitra Pengolah',
        items: [
            {
                question: 'Siapa saja yang bisa mendaftar sebagai Mitra Pengolah di Replate?',
                answer: 'Ada tiga jenis mitra yang bisa bergabung: (1) Peternak: pemilik kandang sapi, kambing, ayam, atau bebek yang membutuhkan suplai pakan rutin; (2) Pembudidaya Maggot BSF: yang memanfaatkan sisa organik untuk pakan larva; (3) Pengelola Kompos Desa: kelompok tani atau individu yang mengolah limbah organik menjadi pupuk kompos.',
            },
            {
                question: 'Bagaimana cara mendaftar sebagai Mitra Pengolah?',
                answer: 'Pendaftaran dilakukan langsung melalui Admin BUMDes desa Anda. Datang ke kantor BUMDes atau hubungi admin via nomor resmi desa, lalu sampaikan jenis usaha pengolahan, kapasitas penerimaan per minggu (dalam kg), dan alamat lokasi pengambilan. Admin akan mendaftarkan akun partner Anda ke sistem Replate.',
            },
            {
                question: 'Apa saja kewajiban dan tugas Mitra Pengolah?',
                answer: 'Jika sistem membuat pengalihan, mitra menerima notifikasi dan permintaan transaksi. Pengambilan perlu dikoordinasikan dan dikonfirmasi oleh pihak yang terlibat.',
            },
            {
                question: 'Apakah Mitra Pengolah mendapat kompensasi atau keuntungan?',
                answer: 'Replate tidak menetapkan kompensasi atau menerbitkan sertifikat kontribusi secara otomatis. Mitra dan pihak terkait perlu menyepakati pengambilan serta pemanfaatan produk.',
            },
        ],
    },
    {
        category: 'Akun & Profil',
        items: [
            {
                question: 'Bagaimana cara mengubah kata sandi atau email akun saya?',
                answer: 'Buka Pengaturan Profil. Ubah email di bagian Informasi Pribadi, lalu pilih Simpan Perubahan. Untuk mengganti kata sandi, gunakan bagian Perbarui Kata Sandi dan masukkan kata sandi saat ini.',
            },
            {
                question: 'Apakah saya bisa menghapus akun dan data saya secara permanen?',
                answer: 'Buka Pengaturan Profil, pilih Hapus Akun, lalu konfirmasi dengan kata sandi Anda. Penghapusan dilakukan langsung dan tidak dapat dibatalkan.',
            },
        ],
    },
    {
        category: 'Notifikasi & Chat',
        items: [
            {
                question: 'Bagaimana cara berkomunikasi dengan penjual atau pembeli?',
                answer: 'Setiap listing produk memiliki tombol "Chat" untuk memulai percakapan langsung dengan penjual. Riwayat chat tersimpan di menu Pesan dan dapat diakses kapan saja. Chat hanya dapat dimulai setelah produk masih aktif/tersedia.',
            },
            {
                question: 'Notifikasi apa saja yang akan saya terima dari Replate?',
                answer: 'Notifikasi dapat dikirim untuk pesanan, perubahan status produk, transaksi, percakapan, dan RePoin.',
            },
        ],
    },
    {
        category: 'Akses & Konektivitas',
        items: [
            {
                question: 'Apakah Replate bisa diakses tanpa koneksi internet?',
                answer: 'Tidak. Replate membutuhkan koneksi internet untuk membuka katalog, mengelola akun, mengirim pesan, dan melakukan transaksi. Katalog belum tersedia secara offline.',
            },
            {
                question: 'Apakah Replate tersedia sebagai aplikasi mobile (Android/iOS)?',
                answer: 'Belum ada aplikasi native Android atau iOS. Replate digunakan melalui browser di ponsel maupun komputer.',
            },
            {
                question: 'Browser apa yang direkomendasikan untuk menggunakan Replate?',
                answer: 'Replate berjalan optimal di Google Chrome, Mozilla Firefox, Microsoft Edge, dan Safari versi terbaru. Untuk pengalaman terbaik di perangkat mobile, gunakan Chrome for Android atau Safari for iOS.',
            },
        ],
    },
];

export default function FAQ() {
    return (
        <NavbarLayout>
            <Head title="FAQ & Pusat Bantuan | Replate" />

            <div className="w-full max-w-4xl mx-auto space-y-8 py-2 sm:py-4">
                <div className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 md:p-10 shadow-xs">
                    <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight">
                        Pertanyaan yang Sering Diajukan
                    </h1>
                    <p className="text-sm sm:text-base text-gray-600 mt-2 max-w-2xl leading-relaxed">
                        Temukan informasi lengkap seputar mekanisme sirkular pangan, batas waktu aman, transaksi, hingga peran BUMDes di Replate.
                    </p>
                </div>

                <div className="space-y-6">
                    {faqData.map((section) => (
                        <div key={section.category} className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 shadow-xs">
                            <h2 className="text-base font-extrabold text-emerald-800 uppercase tracking-wider mb-4 pb-2 border-b border-gray-100">
                                {section.category}
                            </h2>
                            <div className="divide-y divide-gray-100">
                                {section.items.map((item, i) => (
                                    <FAQItem key={i} question={item.question} answer={item.answer} />
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </NavbarLayout>
    );
}