import { ShieldAlert } from 'lucide-react';

export default function TimeoutWorkflowSection() {
    const stages = [
        {
            title: 'Produk tampil di marketplace',
            desc: 'Penjual mencantumkan kondisi pangan. Durasi tayang ditentukan berdasarkan kondisi produk.',
            timeframe: 'Sesuai kondisi produk',
        },
        {
            title: 'Harga turun setelah 75% durasi',
            desc: 'Jika produk belum terjual dan timer tidak dijeda, sistem menurunkan harga sebesar 25%.',
            timeframe: '75% durasi tayang',
        },
        {
            title: 'Produk jual/barter dialihkan ke mitra',
            desc: 'Saat durasi tayang produk jual atau barter habis, sistem langsung menyalurkannya ke mitra pengolah sesuai kategori dan kuota agar tidak menjadi gratisan dadakan.',
            timeframe: 'Akhir durasi tayang',
        },
        {
            title: 'Jendela akhir khusus mode donasi',
            desc: 'Listing yang sejak awal dipasang sebagai Donasi mendapat jendela akhir (maksimal 2 klaim/hari per warga) sebelum dialihkan ke mitra jika tetap belum diklaim.',
            timeframe: '2-24 jam setelah donasi',
        },
    ];

    return (
        <section id="cara-kerja" className="bg-gray-50 border-y border-gray-200 py-20 sm:py-28 lg:py-32">
            <div className="max-w-[1400px] mx-auto px-6 sm:px-8 lg:px-12">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
                    <div className="lg:col-span-5 text-left">
                        <p className="text-xs sm:text-sm font-bold uppercase tracking-wider text-stone-600 mb-2">
                            Alur produk
                        </p>

                        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-gray-900 tracking-tight leading-tight mb-4">
                            Apa yang terjadi pada produk yang belum terjual?
                        </h2>

                        <p className="text-gray-600 text-sm sm:text-base leading-relaxed mb-6">
                            Timer menurunkan harga barang yang mendekati batas aman, lalu mengarahkan produk kedaluwarsa langsung ke mitra pengolah tanpa mengubah barang jualan menjadi donasi gratis.
                        </p>

                        <div className="p-5 sm:p-6 bg-white rounded-2xl border border-gray-200 space-y-2.5 shadow-2xs">
                            <div className="flex items-center gap-2.5">
                                <ShieldAlert size={18} className="text-emerald-700 flex-shrink-0" />
                                <span className="text-xs font-bold text-gray-900 uppercase tracking-wide">
                                    Konfirmasi serah terima
                                </span>
                            </div>
                            <p className="text-xs text-gray-600 leading-relaxed">
                                Status pengalihan bukan bukti bahwa produk sudah diambil atau diolah. Konfirmasi penerimaan tetap diperlukan.
                            </p>
                        </div>
                    </div>

                    <div className="lg:col-span-7 space-y-3.5 sm:space-y-4">
                        {stages.map((st, sIdx) => (
                            <div
                                key={st.title}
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
