import { ShoppingBasket, ArrowLeftRight, HeartHandshake, Sprout, Check } from 'lucide-react';

export default function FourPillarsSection() {
    const pillars = [
        {
            title: 'Jual-Beli Diskon Cepat',
            badge: 'Pencegahan Kerugian',
            icon: ShoppingBasket,
            description: 'Pangan berlebih yang masih sangat layak konsumsi dijual dengan potongan harga hingga 25% agar cepat terserap warga sekitar.',
            points: [
                'Potongan harga otomatis bertahap mendekati kedaluwarsa',
                'Notifikasi instan ke warga dalam radius terdekat',
                'Titik serah terima fleksibel di warung atau posko BUMDes',
            ],
        },
        {
            title: 'Barter Hasil Bumi Antar-Warga',
            badge: 'Tanpa Uang Tunai',
            icon: ArrowLeftRight,
            description: 'Tukar kelebihan panen sayuran, umbi-umbian, beras, atau sembako dengan tetangga tanpa memerlukan perputaran uang tunai.',
            points: [
                'Timer kesegaran otomatis di-pause saat tawar-menawar barter',
                'Kanal negosiasi langsung antarwarga secara transparan',
                'Opsi barter murni barang atau campuran kompensasi',
            ],
        },
        {
            title: 'Donasi Pangan Cepat & Tepat Sasaran',
            badge: 'Kepedulian Sosial',
            icon: HeartHandshake,
            description: 'Salurkan makanan siap saji atau bahan pangan harian secara gratis untuk keluarga prasejahtera dan panti asuhan di desa.',
            points: [
                'Penyaluran cepat dalam hitungan jam sebelum mutu pangan menurun',
                'Prioritas klaim otomatis bagi warga terdaftar prasejahtera',
                'Mendapatkan poin reputasi kepedulian sosial RePoin',
            ],
        },
        {
            title: 'Alih Fungsi Pakan Ternak & Kompos',
            badge: 'Sirkularitas Total',
            icon: Sprout,
            description: 'Sisa makanan yang melewati batas aman konsumsi manusia otomatis dialihkan ke peternak bebek/sapi dan budidaya maggot BSF lokal.',
            points: [
                'Nol timbunan sampah pangan organik ke tempat sampah desa',
                'Pasokan pakan organik gratis dan konsisten bagi peternak',
                'Daur ulang sisa organik menjadi pupuk kompos penyubur tanah',
            ],
        },
    ];

    return (
        <section className="max-w-[1400px] mx-auto px-6 sm:px-8 lg:px-12 py-16 sm:py-20 border-b border-gray-200">
            <div className="max-w-3xl text-left mb-10 sm:mb-12">
                <p className="text-xs sm:text-sm font-bold uppercase tracking-wider text-emerald-800 mb-2">
                    Empat Jalur Penyelamatan Pangan
                </p>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-gray-900 tracking-tight leading-tight">
                    Setiap Kondisi Pangan Memiliki Jalur Penyelamatannya
                </h2>
                <p className="text-xs sm:text-sm text-gray-600 mt-2 leading-relaxed">
                    Sistem Replate secara otomatis mengarahkan setiap kondisi makanan ke jalur distribusi paling optimal agar tidak ada yang terbuang sia-sia.
                </p>
            </div>

            {/* Unified 4-Column / 2-Column Responsive Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                {pillars.map((item, idx) => {
                    const Icon = item.icon;
                    return (
                        <div
                            key={idx}
                            className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-7 flex flex-col justify-between shadow-2xs hover:border-gray-300 transition-colors"
                        >
                            <div>
                                <div className="w-10 h-10 rounded-xl bg-gray-100 text-gray-700 flex items-center justify-center mb-4">
                                    <Icon size={20} />
                                </div>

                                <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-2">
                                    {item.title}
                                </h3>

                                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed mb-6">
                                    {item.description}
                                </p>
                            </div>

                            <div className="pt-4 border-t border-gray-100 space-y-2">
                                {item.points.map((pt, pIdx) => (
                                    <div key={pIdx} className="flex items-start gap-2.5 text-xs text-gray-600">
                                        <Check size={14} className="text-emerald-700 flex-shrink-0 mt-0.5" />
                                        <span>{pt}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}
