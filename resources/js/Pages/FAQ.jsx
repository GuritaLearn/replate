import { Head } from '@inertiajs/react';
import { useState, useMemo } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';
import NavbarLayout from '@/Layouts/NavbarLayout';

function FAQItem({ question, answer }) {
    const [open, setOpen] = useState(false);
    return (
        <div className="border-b border-gray-100 last:border-0">
            <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpen(!open)}
                className="w-full min-h-[44px] flex items-center justify-between py-4 sm:py-5 text-left rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
            >
                <span className="text-sm sm:text-base font-bold text-gray-900 pr-4">{question}</span>
                <ChevronDown
                    size={18}
                    aria-hidden="true"
                    className={`text-gray-600 flex-shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
                />
            </button>
            {open && (
                <div className="pb-5 -mt-1">
                    <p className="text-sm text-gray-700 leading-relaxed">{answer}</p>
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
                answer: 'Replate adalah marketplace hiper-lokal tingkat desa untuk membeli, membarter, atau mendonasikan pangan berlebih sebelum terbuang menjadi sampah makanan. Katalognya memisahkan tegas pangan konsumsi manusia dengan bahan pakan ternak dan kompos.',
            },
            {
                question: 'Siapa saja yang bisa menggunakan Replate?',
                answer: 'Warga, warung, katering, serta pelaku usaha di desa dan kecamatan terdaftar di Banyuwangi dapat menggunakan marketplace. Mitra pengolah yang didaftarkan BUMDes juga dapat menerima pengalihan produk yang melewati batas waktu tayang.',
            },
            {
                question: 'Apakah aplikasi Replate memungut biaya?',
                answer: 'Tidak. Replate tidak memungut komisi dan tidak memproses pembayaran di dalam aplikasi. Pembeli dan penjual menyepakati pembayaran serta serah terima secara langsung.',
            },
        ],
    },
    {
        category: 'Jual-Beli, Stok & Pengambilan',
        items: [
            {
                question: 'Bagaimana cara membeli produk di Replate?',
                answer: 'Buka menu Marketplace, pilih produk yang tersedia, tentukan jumlah pembelian (jika stok lebih dari 1), lalu klik tombol "Beli". Pesanan akan masuk ke penjual untuk dikonfirmasi.',
            },
            {
                question: 'Apakah saya bisa membeli sebagian jumlah produk saja (parsial)?',
                answer: 'Ya. Untuk produk dengan stok lebih dari 1, pembeli dapat memilih jumlah yang ingin dibeli dengan tombol (+) dan (-). Selama masih ada sisa stok bebas, produk tetap tayang di Marketplace. Begitu seluruh stok sedang dipesan atau habis terjual, produk otomatis disembunyikan dari Marketplace.',
            },
            {
                question: 'Bagaimana metode pembayaran dan pengambilan barang?',
                answer: 'Pembayaran dilakukan secara langsung (tunai/COD atau QRIS penjual) saat serah terima barang. Penjual menyediakan opsi pengambilan langsung di rumah atau menitipkan barang di Pos Drop Point BUMDes dengan batas waktu pengambilan tertentu.',
            },
            {
                question: 'Apa yang terjadi pada produk yang stoknya habis atau waktunya berakhir?',
                answer: 'Produk yang stoknya habis, seluruh stoknya sedang dipesan, atau batas waktu tayangnya berakhir otomatis disembunyikan dari Marketplace. Namun produk tersebut tetap tersimpan sebagai arsip baca-saja di halaman profil penjual dan riwayat transaksi agar catatan transaksi tetap terjaga.',
            },
            {
                question: 'Kapan transaksi dinyatakan selesai?',
                answer: 'Setelah pembeli menerima pangan dan memeriksa kondisinya, pembeli menekan tombol konfirmasi penerimaan di halaman detail transaksi. Sistem kemudian mencatat transaksi selesai, memperbarui metrik dampak, dan menambahkan RePoin ke penjual.',
            },
        ],
    },
    {
        category: 'Donasi & Barter',
        items: [
            {
                question: 'Bagaimana cara mengklaim donasi makanan?',
                answer: 'Produk berlabel donasi gratis dapat diklaim di Marketplace dengan batas maksimal 2 klaim donasi per akun per hari agar pembagian pangan tetap merata. Anda dapat memilih jumlah unit yang diambil lalu menunggu konfirmasi serah terima dari pendonor.',
            },
            {
                question: 'Bagaimana alur barter hasil bumi di Replate?',
                answer: 'Pada produk berlabel "Barter" atau "Jual & Barter", klik tombol "Ajukan Barter", lalu tulis barang yang Anda tawarkan beserta foto pendukung jika perlu. Penjual dapat menerima, menolak, atau bernegosiasi melalui fitur Chat.',
            },
            {
                question: 'Apa yang terjadi jika tawaran barter ditolak?',
                answer: 'Jika tawaran barter ditolak, produk tetap aktif di Marketplace selama stok dan waktu tayangnya masih tersedia sehingga warga lain dapat mengajukan penawaran baru.',
            },
        ],
    },
    {
        category: 'Sistem RePoin & Reputasi Komunitas',
        items: [
            {
                question: 'Apa itu RePoin dan bagaimana perhitungannya?',
                answer: 'RePoin adalah skor reputasi komunitas yang otomatis didapatkan penjual atau pendonor setiap transaksi selesai. Perhitungannya berdasarkan berat dan kondisi pangan: Layak Konsumsi Langsung = 3 poin/kg, Layak Konsumsi Perlu Dimasak/Diolah = 2 poin/kg, dan Pakan Hewan/Kompos = 1 poin/kg.',
            },
            {
                question: 'Kapan skor RePoin bertambah?',
                answer: 'RePoin otomatis masuk ke akun penjual sesaat setelah pihak penerima (pembeli, penerima donasi, atau mitra) mengonfirmasi bahwa barang telah diterima.',
            },
            {
                question: 'Apa kegunaan RePoin di Replate?',
                answer: 'RePoin berfungsi sebagai indikator kepercayaan dan kontribusi warga (tidak ditukar barang maupun uang tunai). Total RePoin, Level Komunitas, lencana, dan ulasan tampil di kartu Marketplace serta profil penjual.',
            },
        ],
    },
    {
        category: 'Batas Waktu (Timeout) & Mitra Pengolah',
        items: [
            {
                question: 'Apa yang terjadi jika produk belum terjual hingga batas waktu habis?',
                answer: 'Saat 75% durasi tayang terlewati, harga jual otomatis turun 25%. Saat durasi berakhir, produk jual atau barter tidak berubah menjadi donasi gratis publik, melainkan mengikuti pilihan penjual saat mengunggah produk: dialihkan ke mitra pengolah sesuai kategori dan kuota harian, atau ditutup otomatis dari Marketplace tanpa dialihkan ke mitra. Khusus produk yang sejak awal dipasang sebagai Donasi, tersedia jendela klaim tambahan sebelum ditutup atau dialihkan ke mitra.',
            },
            {
                question: 'Bagaimana jika pembeli di Pos Drop Point tidak mengambil barang tepat waktu?',
                answer: 'Jika barang sudah dititipkan di Pos Drop Point tetapi pembeli tidak mengambil melewati batas waktu, transaksi dibatalkan otomatis. Apabila batas tayang produk masih aktif dan segar, stok kembali tayang di Marketplace; jika sudah lewat batas waktu, produk dialihkan ke mitra atau ditutup otomatis sesuai pengaturan penjual.',
            },
            {
                question: 'Siapa saja yang bisa menjadi Mitra Pengolah dan apa tugasnya?',
                answer: 'Ada empat jenis mitra pengolah di Replate: Peternak (pakan ternak), Pengelola Kompos Desa, Pembudidaya Maggot BSF, serta UMKM Pengolah (untuk bahan layak konsumsi atau layak olah). Pendaftaran dilakukan melalui Admin BUMDes dengan mencatat kapasitas penerimaan harian (kg). Jika menerima pengalihan, mitra berkoordinasi untuk penjemputan dan mengonfirmasi penerimaan di portal mitra.',
            },
        ],
    },
    {
        category: 'Keamanan Pangan, Sengketa & Banding',
        items: [
            {
                question: 'Bagaimana jika makanan yang diterima ternyata basi, rusak, atau salah kategori?',
                answer: 'Jika barang bermasalah saat diterima, pembeli dapat mengajukan Laporan / Dispute di halaman transaksi atau detail produk dengan melampirkan bukti foto maupun video. Sistem juga menyediakan tiket Drop-Off BUMDes untuk penanganan pangan basi.',
            },
            {
                question: 'Apakah penjual bisa membela diri jika merasa laporan keliru?',
                answer: 'Ya. Penjual yang dilaporkan memiliki hak mengajukan banding beserta bukti pendukung melalui halaman laporan sebelum Admin BUMDes mengambil keputusan akhir atau menonaktifkan akun.',
            },
            {
                question: 'Bagaimana cara menjadi Penjual Olahan Terverifikasi (UMKM)?',
                answer: 'Warga atau UMKM yang ingin menjual produk olahan pangan konsumsi manusia (misalnya olahan penyelamatan buah terlalu matang atau surplus panen seperti sale pisang, selai buah, dodol, atau bolu) dapat mengajukan verifikasi di menu pengajuan penjual dengan melampirkan foto izin PIRT/rekomendasi desa dan foto tempat produksi. Bahan mentah kebun, kompos, atau pakan hewan tidak memerlukan verifikasi PIRT.',
            },
            {
                question: 'Siapa yang bertanggung jawab atas kualitas makanan yang dijual?',
                answer: 'Penjual bertanggung jawab penuh atas keakuratan deskripsi, tag kondisi, dan kelayakan pangan yang diunggah. Replate menyediakan pemisahan katalog, batas waktu aman, serta moderasi laporan sebagai pengaman komunitas.',
            },
        ],
    },
    {
        category: 'Akun, Chat & Notifikasi',
        items: [
            {
                question: 'Bagaimana cara berkomunikasi dengan penjual atau pembeli?',
                answer: 'Setiap halaman produk aktif memiliki tombol "Chat dengan Penjual" untuk berkoordinasi langsung soal kondisi atau titik pengambilan. Riwayat percakapan tersimpan di menu Chat.',
            },
            {
                question: 'Notifikasi apa saja yang akan saya terima?',
                answer: 'Anda menerima notifikasi untuk pesanan masuk, tawaran barter, pengingat batas waktu atau diskon otomatis, perubahan status transaksi, pesan chat baru, hasil laporan/verifikasi, dan perolehan RePoin.',
            },
            {
                question: 'Bagaimana cara mengubah kata sandi, lokasi desa, atau menghapus akun?',
                answer: 'Buka Pengaturan Profil untuk memperbarui alamat desa/kecamatan, email, atau kata sandi. Di halaman yang sama juga tersedia opsi Hapus Akun secara permanen dengan konfirmasi kata sandi.',
            },
        ],
    },
    {
        category: 'Akses & Konektivitas',
        items: [
            {
                question: 'Apakah Replate bisa diakses tanpa koneksi internet atau lewat aplikasi mobile?',
                answer: 'Replate membutuhkan koneksi internet untuk memuat katalog, chat, dan transaksi. Saat ini Replate diakses melalui browser ponsel maupun komputer (tersedia dukungan PWA/browser modern, belum ada aplikasi toko resmi Android/iOS).',
            },
            {
                question: 'Browser apa yang direkomendasikan untuk menggunakan Replate?',
                answer: 'Replate berjalan optimal di Google Chrome, Mozilla Firefox, Microsoft Edge, dan Safari versi terbaru pada perangkat desktop maupun ponsel.',
            },
        ],
    },
];

export default function FAQ() {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');

    const normalizedQuery = searchQuery.trim().toLowerCase();

    const filteredSections = useMemo(() => {
        return faqData
            .filter((section) => selectedCategory === 'all' || section.category === selectedCategory)
            .map((section) => {
                if (!normalizedQuery) return section;
                const matchingItems = section.items.filter(
                    (item) =>
                        item.question.toLowerCase().includes(normalizedQuery) ||
                        item.answer.toLowerCase().includes(normalizedQuery)
                );
                return { ...section, items: matchingItems };
            })
            .filter((section) => section.items.length > 0);
    }, [normalizedQuery, selectedCategory]);

    const totalVisibleQuestions = useMemo(
        () => filteredSections.reduce((sum, s) => sum + s.items.length, 0),
        [filteredSections]
    );

    return (
        <NavbarLayout>
            <Head title="FAQ & Pusat Bantuan | Replate" />

            <div className="w-full max-w-4xl mx-auto space-y-6 py-2 sm:py-4">
                <div className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 md:p-10 shadow-xs space-y-5">
                    <div>
                        <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight">
                            Pertanyaan yang Sering Diajukan
                        </h1>
                        <p className="text-sm sm:text-base text-gray-700 mt-2 max-w-2xl leading-relaxed">
                            Panduan ringkas seputar cara kerja Marketplace Replate, pemisahan katalog, batas waktu tayang, transaksi, dan peran BUMDes.
                        </p>
                    </div>

                    {/* Instant Search */}
                    <div className="relative">
                        <label htmlFor="faq-search" className="sr-only">
                            Cari pertanyaan FAQ
                        </label>
                        <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" aria-hidden="true" />
                        <input
                            id="faq-search"
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Cari topik: donasi, barter, mitra, timeout, RePoin, PIRT..."
                            className="w-full min-h-[44px] pl-10 pr-10 py-2.5 border border-gray-300 rounded-xl text-sm text-gray-900 placeholder-gray-500 focus:outline-none focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700"
                        />
                        {searchQuery && (
                            <button
                                type="button"
                                onClick={() => setSearchQuery('')}
                                aria-label="Hapus pencarian FAQ"
                                className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] flex items-center justify-center text-gray-600 hover:text-gray-900 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
                            >
                                <X size={16} aria-hidden="true" />
                            </button>
                        )}
                    </div>

                    {/* Category Tabs */}
                    <div role="tablist" aria-label="Filter topik FAQ" className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            role="tab"
                            aria-selected={selectedCategory === 'all'}
                            onClick={() => setSelectedCategory('all')}
                            className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 ${
                                selectedCategory === 'all'
                                    ? 'bg-emerald-800 text-white border-emerald-800'
                                    : 'bg-stone-50 text-gray-700 border-stone-200 hover:bg-stone-100'
                            }`}
                        >
                            Semua Topik
                        </button>
                        {faqData.map((section) => (
                            <button
                                key={section.category}
                                type="button"
                                role="tab"
                                aria-selected={selectedCategory === section.category}
                                onClick={() => setSelectedCategory(section.category)}
                                className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 ${
                                    selectedCategory === section.category
                                        ? 'bg-emerald-800 text-white border-emerald-800'
                                        : 'bg-stone-50 text-gray-700 border-stone-200 hover:bg-stone-100'
                                }`}
                            >
                                {section.category}
                            </button>
                        ))}
                    </div>

                    {(normalizedQuery || selectedCategory !== 'all') && (
                        <p className="text-xs text-gray-600 font-medium">
                            Menampilkan <strong className="text-gray-900">{totalVisibleQuestions}</strong> pertanyaan yang sesuai.
                        </p>
                    )}
                </div>

                {filteredSections.length > 0 ? (
                    <div className="space-y-6">
                        {filteredSections.map((section) => (
                            <section key={section.category} className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 shadow-xs">
                                <h2 className="text-base sm:text-lg font-extrabold text-emerald-800 mb-3 pb-2.5 border-b border-gray-200">
                                    {section.category}
                                </h2>
                                <div className="divide-y divide-gray-100">
                                    {section.items.map((item) => (
                                        <FAQItem key={item.question} question={item.question} answer={item.answer} />
                                    ))}
                                </div>
                            </section>
                        ))}
                    </div>
                ) : (
                    <div className="bg-white rounded-3xl border border-gray-200 p-10 text-center space-y-3 shadow-xs">
                        <p className="text-base font-bold text-gray-900">
                            Tidak ada pertanyaan yang cocok dengan &ldquo;{searchQuery}&rdquo;
                        </p>
                        <p className="text-sm text-gray-600">
                            Coba kata kunci lain atau pilih tab Semua Topik.
                        </p>
                        <button
                            type="button"
                            onClick={() => {
                                setSearchQuery('');
                                setSelectedCategory('all');
                            }}
                            className="inline-flex min-h-[44px] items-center justify-center px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold rounded-xl transition"
                        >
                            Reset Filter FAQ
                        </button>
                    </div>
                )}
            </div>
        </NavbarLayout>
    );
}