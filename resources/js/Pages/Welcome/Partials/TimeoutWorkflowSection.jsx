import { useState } from 'react';
import { ShieldAlert } from 'lucide-react';

const FLOWS = {
    sell: {
        label: 'Alur Jual / Barter',
        stages: [
            {
                title: 'Produk tampil di marketplace',
                desc: 'Penjual mencantumkan kondisi pangan dan memilih apakah produk dialihkan ke mitra atau ditutup otomatis saat waktu habis.',
                timeframe: 'Sesuai kondisi produk',
            },
            {
                title: 'Harga turun setelah 75% durasi',
                desc: 'Jika produk jual belum terjual dan timer tidak dijeda, sistem menurunkan harga otomatis sebesar 25%.',
                timeframe: '75% durasi tayang',
            },
            {
                title: 'Dialihkan ke mitra atau ditutup otomatis',
                desc: 'Saat durasi habis, produk langsung dialihkan ke mitra pengolah sesuai kuota atau ditutup otomatis dari marketplace tanpa menjadi gratisan dadakan.',
                timeframe: 'Akhir durasi tayang',
            },
        ],
    },
    donate: {
        label: 'Alur Mode Donasi',
        stages: [
            {
                title: 'Donasi tampil untuk warga',
                desc: 'Produk berstatus donasi dapat diklaim langsung oleh warga (maksimal 2 klaim per hari per akun agar pembagian merata).',
                timeframe: 'Durasi utama',
            },
            {
                title: 'Jendela akhir khusus mode donasi',
                desc: 'Jika masih tersisa saat durasi utama habis, donasi mendapat jendela akhir tambahan sebelum diproses lebih lanjut.',
                timeframe: '2 - 24 jam tambahan',
            },
            {
                title: 'Dialihkan ke mitra atau ditutup',
                desc: 'Jika tetap belum diklaim hingga jendela akhir berakhir, produk dialihkan ke mitra pengolah atau ditutup sesuai pengaturan pendonor.',
                timeframe: 'Akhir jendela donasi',
            },
        ],
    },
};

export default function TimeoutWorkflowSection() {
    const [activeFlow, setActiveFlow] = useState('sell');
    const stages = FLOWS[activeFlow].stages;

    return (
        <section id="cara-kerja" className="bg-gray-50 border-y border-gray-200 py-20 sm:py-28 lg:py-32">
            <div className="max-w-[1400px] mx-auto px-6 sm:px-8 lg:px-12">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
                    <div className="lg:col-span-5 text-left">
                        <p className="text-xs sm:text-sm font-bold uppercase tracking-wider text-stone-700 mb-2">
                            Alur produk
                        </p>

                        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-gray-900 tracking-tight leading-tight mb-4">
                            Apa yang terjadi pada produk yang belum terjual?
                        </h2>

                        <p className="text-gray-700 text-sm sm:text-base leading-relaxed mb-6">
                            Timer menurunkan harga barang yang mendekati batas aman, lalu menyalurkan atau menutup listing saat kedaluwarsa tanpa mengubah barang jualan menjadi donasi gratis.
                        </p>

                        <div className="p-5 sm:p-6 bg-white rounded-2xl border border-gray-200 space-y-2.5 shadow-2xs">
                            <div className="flex items-center gap-2.5">
                                <ShieldAlert size={18} className="text-emerald-700 flex-shrink-0" aria-hidden="true" />
                                <span className="text-xs font-bold text-gray-900 uppercase tracking-wide">
                                    Konfirmasi serah terima
                                </span>
                            </div>
                            <p className="text-xs text-gray-700 leading-relaxed">
                                Status pengalihan bukan bukti bahwa produk sudah diambil atau diolah. Konfirmasi penerimaan tetap diperlukan.
                            </p>
                        </div>
                    </div>

                    <div className="lg:col-span-7 space-y-4">
                        <div role="tablist" aria-label="Pilih simulasi alur batas waktu" className="inline-flex bg-white p-1 rounded-xl border border-gray-200 shadow-2xs">
                            {Object.entries(FLOWS).map(([key, flow]) => (
                                <button
                                    key={key}
                                    type="button"
                                    role="tab"
                                    aria-selected={activeFlow === key}
                                    onClick={() => setActiveFlow(key)}
                                    className={`min-h-[40px] px-4 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800 ${
                                        activeFlow === key
                                            ? 'bg-emerald-800 text-white'
                                            : 'text-gray-700 hover:text-gray-950'
                                    }`}
                                >
                                    {flow.label}
                                </button>
                            ))}
                        </div>

                        <div className="space-y-3.5 sm:space-y-4">
                            {stages.map((st, sIdx) => (
                                <div
                                    key={st.title}
                                    className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 shadow-2xs hover:border-gray-300 transition-colors"
                                >
                                    <div className="flex items-center justify-between gap-3 mb-2">
                                        <div className="flex items-center gap-2.5">
                                            <span className="text-xs font-black text-emerald-800">0{sIdx + 1}</span>
                                            <h3 className="font-bold text-gray-900 text-base">
                                                {st.title}
                                            </h3>
                                        </div>
                                        <span className="text-[11px] text-gray-600 font-semibold">
                                            {st.timeframe}
                                        </span>
                                    </div>
                                    <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">
                                        {st.desc}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
