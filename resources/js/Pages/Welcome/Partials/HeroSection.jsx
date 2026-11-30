import { Link } from '@inertiajs/react';
import { ShoppingBasket, PlusCircle, ShieldCheck, HeartHandshake, ArrowRight, Percent, Heart, Sprout } from 'lucide-react';

export default function HeroSection({ stats, auth }) {
    const isLoggedIn = Boolean(auth?.user);

    return (
        <section className="relative bg-white border-b border-gray-200">
            <div className="max-w-[1400px] mx-auto px-6 sm:px-8 lg:px-12 py-16 sm:py-20 lg:py-24">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">

                    {/* Kolom Kiri: Pesan Utama & Pilihan Aksi Warga */}
                    <div className="lg:col-span-7">
                        <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-black text-gray-900 leading-[1.15] tracking-tight mb-6">
                            Makanannya masih segar, <br className="hidden sm:inline" />
                            <span className="text-emerald-700">kenapa harus jadi sampah?</span>
                        </h1>

                        <p className="text-base sm:text-lg text-gray-600 leading-relaxed mb-8 max-w-2xl">
                            Selamatkan kelebihan bahan pangan dan masakan di desa kita. Beli lauk warung dengan harga miring, tukar hasil kebun antar-tetangga tanpa uang tunai, atau salurkan ke peternak bebek dan kompos desa sebelum terbuang sia-sia.
                        </p>

                        <div className="flex flex-wrap items-center gap-3.5 mb-10">
                            <Link
                                href="/marketplace"
                                className="inline-flex items-center justify-center px-7 py-3.5 bg-emerald-700 text-white font-bold text-sm sm:text-base rounded-xl hover:bg-emerald-800 transition shadow-xs active:scale-[0.98]"
                            >
                                <ShoppingBasket size={18} className="mr-2" />
                                Cari Pangan Murah Hari Ini
                            </Link>

                            <Link
                                href="/products/create"
                                className="inline-flex items-center justify-center px-7 py-3.5 bg-white text-gray-800 font-bold text-sm sm:text-base rounded-xl border border-gray-300 hover:bg-gray-50 hover:border-gray-400 transition shadow-2xs active:scale-[0.98]"
                            >
                                <PlusCircle size={18} className="mr-2 text-emerald-700" />
                                Pasang Pangan Berlebih
                            </Link>
                        </div>

                        {/* Nilai Gotong Royong Desa */}
                        <div className="pt-6 border-t border-gray-100 flex flex-wrap items-center gap-y-3 gap-x-8 text-xs sm:text-sm text-gray-600">
                            <div className="flex items-center gap-2">
                                <ShieldCheck size={16} className="text-emerald-700 shrink-0" />
                                <span>Posko serah terima di BUMDes</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <HeartHandshake size={16} className="text-emerald-700 shrink-0" />
                                <span>Bebas biaya bagi sesama warga</span>
                            </div>
                        </div>
                    </div>

                    {/* Kolom Kanan: 4 Tahap Timeout Otomatis */}
                    <div className="lg:col-span-5">
                        <div className="bg-stone-50 rounded-2xl border border-stone-200 p-6 sm:p-7 space-y-4">

                            {/* Header */}
                            <div className="pb-4 border-b border-stone-200">
                                <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
                                    Sistem Timeout Otomatis
                                </p>
                                <h2 className="text-base font-extrabold text-stone-900 mt-1">
                                    Empat Tahap Penyelamatan Pangan
                                </h2>
                            </div>

                            {/* Tahap 1 */}
                            <div className="bg-white rounded-xl p-3.5 border border-stone-200 shadow-2xs flex items-start gap-3">
                                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-800 flex items-center justify-center shrink-0 border border-emerald-100 text-xs font-black">
                                    01
                                </div>
                                <div className="min-w-0">
                                    <div className="flex items-center justify-between gap-2">
                                        <h3 className="font-bold text-gray-900 text-sm">Penayangan Awal</h3>
                                        <span className="text-[10px] text-stone-400 font-medium shrink-0">0–24 Jam</span>
                                    </div>
                                    <p className="text-xs text-gray-600 mt-0.5 leading-relaxed">
                                        Harga normal, bisa dijual atau dibarter. Timer kesegaran mulai berjalan.
                                    </p>
                                </div>
                            </div>

                            {/* Tahap 2 */}
                            <div className="bg-white rounded-xl p-3.5 border border-amber-200 shadow-2xs flex items-start gap-3">
                                <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-800 flex items-center justify-center shrink-0 border border-amber-200">
                                    <Percent size={15} />
                                </div>
                                <div className="min-w-0">
                                    <div className="flex items-center justify-between gap-2">
                                        <h3 className="font-bold text-gray-900 text-sm">Diskon 25% Otomatis</h3>
                                        <span className="text-[10px] text-stone-400 font-medium shrink-0">Mendekati Batas</span>
                                    </div>
                                    <p className="text-xs text-gray-600 mt-0.5 leading-relaxed">
                                        Sistem memotong harga agar produk cepat terserap warga sekitar.
                                    </p>
                                </div>
                            </div>

                            {/* Tahap 3 */}
                            <div className="bg-white rounded-xl p-3.5 border border-sky-200 shadow-2xs flex items-start gap-3">
                                <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-800 flex items-center justify-center shrink-0 border border-sky-200">
                                    <Heart size={15} />
                                </div>
                                <div className="min-w-0">
                                    <div className="flex items-center justify-between gap-2">
                                        <h3 className="font-bold text-gray-900 text-sm">Donasi Gratis</h3>
                                        <span className="text-[10px] text-stone-400 font-medium shrink-0">Batas Konsumsi</span>
                                    </div>
                                    <p className="text-xs text-gray-600 mt-0.5 leading-relaxed">
                                        Dialihkan ke etalase donasi, bisa diambil warga yang membutuhkan.
                                    </p>
                                </div>
                            </div>

                            {/* Tahap 4 */}
                            <div className="bg-white rounded-xl p-3.5 border border-stone-200 shadow-2xs flex items-start gap-3">
                                <div className="w-8 h-8 rounded-lg bg-stone-100 text-stone-700 flex items-center justify-center shrink-0 border border-stone-200">
                                    <Sprout size={15} />
                                </div>
                                <div className="min-w-0">
                                    <div className="flex items-center justify-between gap-2">
                                        <h3 className="font-bold text-gray-900 text-sm">Pakan &amp; Kompos</h3>
                                        <span className="text-[10px] text-stone-400 font-medium shrink-0">Daur Ulang</span>
                                    </div>
                                    <p className="text-xs text-gray-600 mt-0.5 leading-relaxed">
                                        Disalurkan ke peternak lokal dan pengolah kompos binaan BUMDes.
                                    </p>
                                </div>
                            </div>

                            {/* Footer */}
                            <div className="pt-1 flex items-center justify-between text-xs text-stone-600 border-t border-stone-200">
                                <span>{stats.weightKg} kg pangan diselamatkan</span>
                                <Link
                                    href="/marketplace"
                                    className="text-emerald-700 font-bold hover:text-emerald-800 transition flex items-center gap-1"
                                >
                                    Buka Katalog Desa <ArrowRight size={14} />
                                </Link>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </section>
    );
}
