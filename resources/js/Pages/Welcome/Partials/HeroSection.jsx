import { Link } from '@inertiajs/react';
import { ShoppingBasket, PlusCircle, HeartHandshake, Coins } from 'lucide-react';

export default function HeroSection() {
    return (
        <section className="relative bg-white border-b border-gray-200">
            <div className="max-w-[1400px] mx-auto px-6 sm:px-8 lg:px-12 py-16 sm:py-20 lg:py-24">
                <div className="max-w-4xl">
                    <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-black text-gray-900 leading-[1.15] tracking-tight mb-6">
                        Makanannya masih berguna, <br className="hidden sm:inline" />
                        <span className="text-emerald-700">kenapa harus jadi sampah?</span>
                    </h1>

                    <p className="text-base sm:text-lg text-gray-600 leading-relaxed mb-8 max-w-2xl">
                        Temukan pangan berlebih yang ditawarkan warga dan warung. Beli produk, ajukan barter hasil bumi, atau klaim donasi yang tersedia di marketplace.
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

                    <div className="pt-6 border-t border-gray-100 flex flex-wrap items-center gap-y-3 gap-x-8 text-xs sm:text-sm text-gray-600">
                        <div className="flex items-center gap-2">
                            <HeartHandshake size={16} className="text-emerald-700 shrink-0" />
                            <span>Jual, barter, atau klaim donasi</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Coins size={16} className="text-emerald-700 shrink-0" />
                            <span>RePoin dicatat setelah transaksi selesai</span>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
