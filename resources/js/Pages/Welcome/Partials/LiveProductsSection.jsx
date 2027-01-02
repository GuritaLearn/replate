import { useState, useMemo } from 'react';
import { Link } from '@inertiajs/react';
import ProductImage from '@/Components/ui/ProductImage';
import { formatTimeLeftShort } from '@/Utils/time';
import { CONDITION_STYLE_MAP, getCategoryLabel } from '@/Utils/productMeta';
import { MapPin, Clock, ArrowRight, CheckCircle2 } from 'lucide-react';

const MODE_TABS = [
    { key: 'all', label: 'Semua' },
    { key: 'sell', label: 'Jual Terjangkau' },
    { key: 'barter', label: 'Barter' },
    { key: 'donate', label: 'Donasi Gratis' },
];

export default function LiveProductsSection({ products = [] }) {
    const [selectedMode, setSelectedMode] = useState('all');

    const visibleProducts = useMemo(() => {
        if (selectedMode === 'all') return products;
        if (selectedMode === 'sell') {
            return products.filter((p) => p.transaction_mode === 'sell' || p.transaction_mode === 'sell_and_barter');
        }
        if (selectedMode === 'barter') {
            return products.filter((p) => p.transaction_mode === 'barter' || p.transaction_mode === 'sell_and_barter');
        }
        return products.filter((p) => p.transaction_mode === 'donate' || p.status === 'timeout_stage_2');
    }, [products, selectedMode]);

    if (!products || products.length === 0) return null;

    return (
        <section className="max-w-[1400px] mx-auto px-6 sm:px-8 lg:px-12 py-16 sm:py-20 border-b border-gray-200">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
                <div>
                    <div className="mb-2">
                        <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                            Produk terbaru
                        </p>
                    </div>
                    <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-gray-900 tracking-tight">
                        Pangan yang tersedia
                    </h2>
                    <p className="text-xs sm:text-sm text-gray-600 mt-1.5">
                        Pilih produk untuk membeli, barter, atau mengklaim donasi yang tersedia di marketplace.
                    </p>
                </div>

                <Link
                    href="/marketplace"
                    className="inline-flex min-h-[44px] items-center gap-1.5 text-xs sm:text-sm font-bold text-emerald-800 hover:text-emerald-900 transition self-start sm:self-auto bg-emerald-50 hover:bg-emerald-100 px-4 py-2 rounded-xl border border-emerald-200/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800"
                >
                    Lihat Semua di Marketplace <ArrowRight size={15} aria-hidden="true" />
                </Link>
            </div>

            {/* Instant Mode Filter */}
            <div role="tablist" aria-label="Filter jalur pangan terbaru" className="flex flex-wrap gap-2 mb-6">
                {MODE_TABS.map((tab) => (
                    <button
                        key={tab.key}
                        type="button"
                        role="tab"
                        aria-selected={selectedMode === tab.key}
                        onClick={() => setSelectedMode(tab.key)}
                        className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800 ${
                            selectedMode === tab.key
                                ? 'bg-emerald-800 text-white border-emerald-800'
                                : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                        }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {visibleProducts.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {visibleProducts.map((product) => {
                    const isDiscounted = product.status === 'timeout_stage_1';
                    const donationHours = product.category === 'siap_santap' ? 2 : 24;
                    const timerEnd = product.status === 'timeout_stage_2' && product.timeout_at
                        ? new Date(new Date(product.timeout_at).getTime() + donationHours * 60 * 60 * 1000).toISOString()
                        : product.timeout_at;
                    const cond = CONDITION_STYLE_MAP[product.condition] ?? { label: product.condition, style: 'text-gray-700 bg-gray-100 border-gray-200' };

                    return (
                        <Link
                            key={product.id}
                            href={`/products/${product.id}`}
                            className="bg-white rounded-2xl border border-gray-200 overflow-hidden flex flex-col justify-between hover:border-emerald-300 transition-colors shadow-2xs group"
                        >
                            <div>
                                <div className="relative aspect-4/3 w-full bg-gray-100 overflow-hidden">
                                    <ProductImage
                                        src={product.photo || product.image_url}
                                        alt={product.title}
                                        category={product.category}
                                        className="w-full h-full object-cover group-hover:scale-102 transition duration-200"
                                    />

                                    {/* Timer */}
                                    {product.timeout_at && (
                                        <div className="absolute top-2.5 left-2.5">
                                            <span className="text-[11px] font-bold px-2.5 py-1 bg-black/75 text-white rounded-md flex items-center gap-1 shadow-2xs">
                                                <Clock size={11} className="text-amber-300" />
                                                <span>{product.timer_paused ? 'Timer dijeda' : formatTimeLeftShort(timerEnd)}</span>
                                            </span>
                                        </div>
                                    )}

                                    {/* Diskon Badge */}
                                    {isDiscounted && (
                                        <div className="absolute top-2.5 right-2.5">
                                            <span className="text-[11px] font-black bg-rose-600 text-white px-2 py-0.5 rounded-md shadow-2xs">
                                                -25%
                                            </span>
                                        </div>
                                    )}
                                </div>

                                <div className="p-4 space-y-2">
                                    <div className="flex items-center gap-2">
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${cond.style}`}>
                                            {cond.label}
                                        </span>
                                        <span className="text-[11px] text-gray-600">
                                            {getCategoryLabel(product.category)}
                                        </span>
                                    </div>

                                    <h3 className="text-sm font-bold text-gray-900 line-clamp-1 group-hover:text-emerald-700 transition">
                                        {product.title}
                                    </h3>

                                    <div className="flex items-center justify-between text-xs text-gray-600 pt-0.5">
                                        {product.desa && (
                                            <span className="flex items-center gap-1 text-[11px] text-gray-600 truncate">
                                                <MapPin size={12} className="text-emerald-700 flex-shrink-0" />
                                                <span>Desa {product.desa}</span>
                                            </span>
                                        )}
                                        {product.user?.role === 'verified_seller' && (
                                            <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200" title="Penjual Olahan Terverifikasi PIRT / Desa">
                                                <CheckCircle2 size={10} className="text-emerald-700" /> Terverifikasi
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="p-4 pt-0 border-t border-gray-100 mt-2">
                                <div className="pt-2.5">
                                    {product.transaction_mode === 'donate' ? (
                                        <span className="text-sm font-bold text-blue-700">Gratis (Donasi)</span>
                                    ) : !product.price && product.transaction_mode === 'barter' ? (
                                        <span className="text-sm font-bold text-purple-700">Barter Hasil Bumi</span>
                                    ) : product.discounted_price ? (
                                        <div className="flex items-baseline gap-1.5">
                                            <span className="text-sm font-black text-rose-700">
                                                Rp {product.discounted_price.toLocaleString('id-ID')}
                                            </span>
                                            <span className="text-[11px] text-gray-600 line-through">
                                                Rp {product.price.toLocaleString('id-ID')}
                                            </span>
                                        </div>
                                    ) : (
                                        <span className="text-sm font-black text-gray-900">
                                            Rp {(product.price ?? 0).toLocaleString('id-ID')}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </Link>
                    );
                })}
                </div>
            ) : (
                <div className="bg-stone-50 rounded-2xl border border-stone-200 p-8 text-center space-y-2.5">
                    <p className="text-sm font-bold text-gray-900">
                        Tidak ada produk beranda pada kategori ini saat ini.
                    </p>
                    <p className="text-xs text-gray-600">
                        Lihat daftar lengkap di halaman Marketplace atau pilih filter jalur lainnya.
                    </p>
                    <div className="pt-1 flex justify-center gap-2">
                        <button
                            type="button"
                            onClick={() => setSelectedMode('all')}
                            className="min-h-[40px] px-3.5 py-1.5 bg-white border border-gray-300 text-gray-800 text-xs font-bold rounded-xl hover:bg-gray-50 transition"
                        >
                            Tampilkan Semua
                        </button>
                        <Link
                            href="/marketplace"
                            className="inline-flex min-h-[40px] items-center px-3.5 py-1.5 bg-emerald-800 text-white text-xs font-bold rounded-xl hover:bg-emerald-900 transition"
                        >
                            Buka Marketplace
                        </Link>
                    </div>
                </div>
            )}
        </section>
    );
}
