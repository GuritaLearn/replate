import { Link } from '@inertiajs/react';
import { Leaf, Utensils, Sprout, RotateCcw, ShieldCheck } from 'lucide-react';

export default function ImpactHighlightSection() {
    return (
        <section className="max-w-[1400px] mx-auto px-6 sm:px-8 lg:px-12 py-16 sm:py-20 lg:py-24">
            <div className="bg-emerald-900 text-white rounded-3xl p-8 sm:p-12 md:p-14 border border-emerald-800 shadow-sm">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-10 sm:mb-12">
                    <div className="text-left">
                        <p className="text-xs sm:text-sm font-bold uppercase tracking-wider text-emerald-300 mb-2">
                            Manfaat Berkelanjutan
                        </p>
                        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight leading-tight">
                            Dampak Nyata bagi Ekonomi & Lingkungan Desa
                        </h2>
                        <p className="text-sm sm:text-base text-emerald-100/90 mt-2.5 max-w-2xl leading-relaxed">
                            Sirkulasi pangan desa secara langsung menjaga ketersediaan makanan bergizi, menekan timbunan sampah basah, dan menghemat pengeluaran dapur warga.
                        </p>
                    </div>
                    <Link
                        href="/impact"
                        className="inline-flex items-center gap-2 px-6 py-3.5 bg-white text-emerald-950 text-xs sm:text-sm font-bold rounded-xl hover:bg-emerald-50 transition-colors shadow-xs flex-shrink-0 active:scale-[0.98]"
                    >
                        <Leaf size={16} /> Lihat Analisis Lengkap Dampak
                    </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
                    <div className="bg-emerald-950/60 rounded-2xl p-6 border border-emerald-800/80 flex flex-col justify-between">
                        <div>
                            <div className="w-11 h-11 rounded-xl bg-emerald-800/80 text-emerald-300 flex items-center justify-center mb-4">
                                <Utensils size={22} />
                            </div>
                            <h3 className="font-bold text-white text-base mb-2">
                                Ketahanan Pangan
                            </h3>
                            <p className="text-xs sm:text-sm text-emerald-100/80 leading-relaxed">
                                Menyalurkan kelebihan makanan layak santap langsung ke warga yang membutuhkan secara cepat, terhormat, dan tepat sasaran.
                            </p>
                        </div>
                    </div>

                    <div className="bg-emerald-950/60 rounded-2xl p-6 border border-emerald-800/80 flex flex-col justify-between">
                        <div>
                            <div className="w-11 h-11 rounded-xl bg-emerald-800/80 text-emerald-300 flex items-center justify-center mb-4">
                                <Sprout size={22} />
                            </div>
                            <h3 className="font-bold text-white text-base mb-2">
                                Pakan & Pupuk Alami
                            </h3>
                            <p className="text-xs sm:text-sm text-emerald-100/80 leading-relaxed">
                                Sisa pangan diolah jadi pakan ternak gratis & kompos penyubur tanaman kebun warga serta kelompok tani binaan BUMDes.
                            </p>
                        </div>
                    </div>

                    <div className="bg-emerald-950/60 rounded-2xl p-6 border border-emerald-800/80 flex flex-col justify-between">
                        <div>
                            <div className="w-11 h-11 rounded-xl bg-emerald-800/80 text-emerald-300 flex items-center justify-center mb-4">
                                <RotateCcw size={22} />
                            </div>
                            <h3 className="font-bold text-white text-base mb-2">
                                Desa Bebas Timbunan TPA
                            </h3>
                            <p className="text-xs sm:text-sm text-emerald-100/80 leading-relaxed">
                                Mengurangi beban timbunan sampah organik di desa melalui sistem sirkulasi mandiri antarwarga dan mitra pengolah.
                            </p>
                        </div>
                    </div>

                    <div className="bg-emerald-950/60 rounded-2xl p-6 border border-emerald-800/80 flex flex-col justify-between">
                        <div>
                            <div className="w-11 h-11 rounded-xl bg-emerald-800/80 text-emerald-300 flex items-center justify-center mb-4">
                                <ShieldCheck size={22} />
                            </div>
                            <h3 className="font-bold text-white text-base mb-2">
                                Cegah Emisi Gas Metana
                            </h3>
                            <p className="text-xs sm:text-sm text-emerald-100/80 leading-relaxed">
                                Mencegah pelepasan gas rumah kaca berbahaya akibat pembusukan sampah makanan yang menumpuk di pembuangan terbuka.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
