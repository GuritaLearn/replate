import { Link } from '@inertiajs/react';
import { ShoppingBasket, PlusCircle, HeartHandshake, Coins } from 'lucide-react';

export default function HeroSection() {
    return (
        <section className="relative overflow-hidden bg-[#9DAE75] border-b border-emerald-950/15">
            <img
                src="/image/hero%20raw.png"
                alt=""
                aria-hidden="true"
                width={1440}
                height={560}
                decoding="sync"
                fetchpriority="high"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right select-none"
            />

            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[#9DAE75]/80 md:bg-transparent md:bg-gradient-to-r md:from-[#9DAE75] md:via-[#9DAE75]/85 md:to-transparent"
            />

            <div className="relative z-10 max-w-[1400px] mx-auto px-6 sm:px-8 lg:px-12 py-14 sm:py-20 lg:py-24">
                <div className="max-w-xl lg:max-w-2xl">
                    <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-black text-gray-900 leading-[1.15] tracking-tight mb-5 sm:mb-6">
                        Makanannya masih berguna, <br className="hidden sm:inline" />
                        <span className="text-emerald-950">kenapa harus jadi sampah?</span>
                    </h1>

                    <p className="text-base sm:text-lg text-gray-900 leading-relaxed mb-8 max-w-xl">
                        Temukan pangan berlebih yang ditawarkan warga dan warung. Beli produk, ajukan barter hasil bumi, atau klaim donasi yang tersedia di marketplace.
                    </p>

                    <div className="flex flex-wrap items-center gap-3.5 mb-8 sm:mb-10">
                        <Link
                            href="/marketplace"
                            className="inline-flex items-center justify-center min-h-[44px] px-7 py-3.5 bg-emerald-800 text-white font-bold text-sm sm:text-base rounded-xl hover:bg-emerald-900 transition shadow-sm active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-950 focus-visible:ring-offset-2 focus-visible:ring-offset-[#9DAE75]"
                        >
                            <ShoppingBasket size={18} className="mr-2" aria-hidden="true" />
                            Cari Pangan Murah Hari Ini
                        </Link>

                        <Link
                            href="/products/create"
                            className="inline-flex items-center justify-center min-h-[44px] px-7 py-3.5 bg-white text-gray-900 font-bold text-sm sm:text-base rounded-xl border border-emerald-900 hover:bg-gray-50 transition shadow-sm active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-950 focus-visible:ring-offset-2 focus-visible:ring-offset-[#9DAE75]"
                        >
                            <PlusCircle size={18} className="mr-2 text-emerald-800" aria-hidden="true" />
                            Pasang Pangan Berlebih
                        </Link>
                    </div>

                    <div className="pt-6 border-t border-emerald-950/15 flex flex-wrap items-center gap-y-3 gap-x-8 text-xs sm:text-sm font-medium text-gray-900">
                        <div className="flex items-center gap-2">
                            <HeartHandshake size={16} className="text-emerald-950 shrink-0" aria-hidden="true" />
                            <span>Jual, barter, atau klaim donasi</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Coins size={16} className="text-emerald-950 shrink-0" aria-hidden="true" />
                            <span>RePoin dicatat setelah transaksi selesai</span>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
