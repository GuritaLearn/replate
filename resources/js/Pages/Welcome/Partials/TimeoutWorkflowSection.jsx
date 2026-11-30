import { Clock, ShieldAlert, CheckCircle } from 'lucide-react';

export default function TimeoutWorkflowSection() {
    const stages = [
        {
            stage: 'Tahap 1',
            badge: 'Harga Normal & Barter',
            badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300',
            title: 'Penayangan Awal dengan Timer Kesegaran',
            desc: 'Warga atau warung mengunggah foto makanan dan kondisi (Siap Konsumsi / Perlu Diolah). Timer otomatis mulai menghitung mundur masa kesegaran bahan.',
            timeframe: '0 - 24 Jam Pertama',
        },
        {
            stage: 'Tahap 2',
            badge: 'Diskon 25% Otomatis',
            badgeColor: 'bg-amber-100 text-amber-900 border-amber-300',
            title: 'Penurunan Harga Penyelamatan Pangan',
            desc: 'Jika mendekati batas aman produk belum terjual, sistem otomatis memotong harga 25% agar menarik minat warga sekitar dan cepat terserap.',
            timeframe: 'Mendekati Batas Aman',
        },
        {
            stage: 'Tahap 3',
            badge: 'Donasi Tanpa Biaya',
            badgeColor: 'bg-blue-100 text-blue-900 border-blue-300',
            title: 'Pengalihan Cepat ke Donasi Warga',
            desc: 'Jika masih belum terserap, makanan dialihkan secara otomatis ke etalase donasi gratis yang bisa langsung diambil oleh warga yang membutuhkan.',
            timeframe: 'Batas Konsumsi Habis',
        },
        {
            stage: 'Tahap 4',
            badge: 'Pakan Ternak & Kompos',
            badgeColor: 'bg-stone-200 text-stone-900 border-stone-300',
            title: 'Distribusi ke Mitra Sirkular Desa',
            desc: 'Produk yang telah melewati batas konsumsi manusia dialihkan ke peternak lokal (pakan ternak) dan pengolah maggot/kompos binaan BUMDes.',
            timeframe: 'Daur Ulang Sirkular',
        },
    ];

    return (
        <section id="cara-kerja" className="bg-gray-50 border-y border-gray-200 py-20 sm:py-28 lg:py-32">
            <div className="max-w-[1400px] mx-auto px-6 sm:px-8 lg:px-12">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
                    {/* Left Column: Concept & Guarantee */}
                    <div className="lg:col-span-5 text-left">
                        <p className="text-xs sm:text-sm font-bold uppercase tracking-wider text-stone-600 mb-2">
                            Alur Berwaktu Otomatis
                        </p>

                        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-gray-900 tracking-tight leading-tight mb-4">
                            Sistem Timeout Otomatis: Jaminan Nol Sampah Makanan
                        </h2>

                        <p className="text-gray-600 text-sm sm:text-base leading-relaxed mb-6">
                            Tidak perlu lagi membuang sisa makanan ke tong sampah. Setiap produk yang masuk ke Replate dipandu oleh sistem berwaktu otomatis agar selalu memiliki nilai guna dan manfaat nyata.
                        </p>

                        <div className="p-5 sm:p-6 bg-white rounded-2xl border border-gray-200 space-y-2.5 shadow-2xs">
                            <div className="flex items-center gap-2.5">
                                <ShieldAlert size={18} className="text-emerald-700 flex-shrink-0" />
                                <span className="text-xs font-bold text-gray-900 uppercase tracking-wide">
                                    Mitigasi Risiko Kerusakan Makanan
                                </span>
                            </div>
                            <p className="text-xs text-gray-600 leading-relaxed">
                                Apabila terjadi ketidaksesuaian kondisi fisik saat serah terima, sistem memiliki fitur penolakan barang dan posko verifikasi sengketa langsung di kantor BUMDes desa.
                            </p>
                        </div>
                    </div>

                    {/* Right Column: Progressive Stages Flow */}
                    <div className="lg:col-span-7 space-y-3.5 sm:space-y-4">
                        {stages.map((st, sIdx) => (
                            <div
                                key={sIdx}
                                className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 shadow-2xs hover:border-gray-300 transition-colors"
                            >
                                <div className="flex items-center justify-between gap-3 mb-2">
                                    <div className="flex items-center gap-2.5">
                                        <span className="text-xs font-black text-gray-400">0{sIdx + 1}</span>
                                        <h3 className="font-bold text-gray-900 text-base">
                                            {st.title}
                                        </h3>
                                    </div>
                                    <span className="text-[11px] text-gray-500 font-medium">
                                        {st.timeframe}
                                    </span>
                                </div>
                                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                                    {st.desc}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
