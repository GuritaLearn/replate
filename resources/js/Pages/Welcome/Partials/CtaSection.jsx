import { Link } from '@inertiajs/react';
import { Trophy } from 'lucide-react';

export default function CtaSection() {
    return (
        <section className="max-w-[1400px] mx-auto px-6 sm:px-8 lg:px-12 py-20 sm:py-28 lg:py-32">
            <div className="bg-emerald-950 border border-emerald-900 rounded-3xl p-12 sm:p-16 lg:p-20 text-center text-white relative shadow-sm">
                <div className="relative max-w-3xl mx-auto">
                    <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-emerald-300 block mb-4">
                        Gerakan Gotong Royong Pangan
                    </span>

                    <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black mb-6 tracking-tight leading-tight text-white">
                        Mari Jadi Bagian dari Gerakan Desa Nol Sampah Makanan
                    </h2>

                    <p className="text-emerald-100 max-w-2xl mx-auto text-base sm:text-lg mb-10 leading-relaxed">
                        Kumpulkan RePoin dari setiap aksi penyelamatan makanan, tukarkan dengan sembako di BUMDes, dan jadilah Pahlawan Pangan di lingkungan desamu.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link
                            href="/register"
                            className="inline-flex items-center justify-center px-9 py-4 bg-white text-emerald-950 font-extrabold text-base rounded-2xl hover:bg-emerald-50 transition-colors shadow-md active:scale-[0.98]"
                        >
                            Daftar Sebagai Warga
                        </Link>
                        <Link
                            href="/leaderboard"
                            className="inline-flex items-center justify-center gap-2.5 px-9 py-4 bg-emerald-800/80 hover:bg-emerald-800 text-white font-bold text-base rounded-2xl transition-colors border border-emerald-700"
                        >
                            <Trophy size={20} className="text-amber-300" /> Lihat Peringkat Warga
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}
