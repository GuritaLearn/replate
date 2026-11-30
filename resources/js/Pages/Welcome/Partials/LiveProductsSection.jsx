import { Link } from '@inertiajs/react';
import ProductImage from '@/Components/ui/ProductImage';
import { formatTimeLeftShort } from '@/Utils/time';
import { MapPin, Clock, ArrowRight, ShoppingBasket, CheckCircle2 } from 'lucide-react';

const CONDITION_MAP = {
    layak_konsumsi:    { label: 'Siap Konsumsi',  style: 'text-emerald-800 bg-emerald-50 border-emerald-200' },
    layak_olah:        { label: 'Perlu Diolah',   style: 'text-amber-800 bg-amber-50 border-amber-200' },
    layak_pakan_kompos:{ label: 'Pakan / Kompos', style: 'text-orange-800 bg-orange-50 border-orange-200' },
};

export default function LiveProductsSection({ products = [] }) {
    if (!products || products.length === 0) return null;

    return (
        <section className="max-w-[1400px] mx-auto px-6 sm:px-8 lg:px-12 py-16 sm:py-20 border-b border-gray-200">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
                <div>
                    <div className="flex items-center gap-2 mb-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
                        <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                            Penyelamatan Pangan Hari Ini
                        </p>
                    </div>
                    <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-gray-900 tracking-tight">
                        Makanan Tersedia di Sekitarmu
                    </h2>
                    <p className="text-xs sm:text-sm text-gray-600 mt-1.5">
                        Ambil lauk warung berdiskon, hasil panen kebun, atau donasi sebelum batas waktu habis.
                    </p>
                </div>

                <Link
                    href="/marketplace"
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-emerald-800 hover:text-emerald-900 transition self-start sm:self-auto bg-emerald-50 hover:bg-emerald-100 px-4 py-2 rounded-xl border border-emerald-200/80"
                >
                    Lihat Semua di Marketplace <ArrowRight size={15} />
                </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {products.map((product) => {
                    const isDiscounted = product.status === 'timeout_stage_1';
                    const cond = CONDITION_MAP[product.condition] ?? { label: product.condition, style: 'text-gray-700 bg-gray-100 border-gray-200' };

                    return (
                        <Link
                            key={product.id}
                            href={`/products/${product.id}`}
                            className="bg-white rounded-2xl border border-gray-200 overflow-hidden flex flex-col justify-between hover:border-emerald-300 transition-colors shadow-2xs group"
                        >
                            <div>
                                <div className="relative aspect-4/3 w-full bg-gray-100 overflow-hidden">
                                    <ProductImage
                                        src={product.image_url}
                                        alt={product.title}
                                        category={product.category}
                                        className="w-full h-full object-cover group-hover:scale-102 transition duration-200"
                                    />

                                    {/* Timer */}
                                    {product.timeout_at && (
                                        <div className="absolute top-2.5 left-2.5">
                                            <span className="text-[11px] font-bold px-2.5 py-1 bg-black/75 text-white rounded-md flex items-center gap-1 shadow-2xs">
                                                <Clock size={11} className="text-amber-300" />
                                                <span>{formatTimeLeftShort(product.timeout_at)}</span>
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
                                        <span className="text-[11px] text-gray-500 capitalize">
                                            {product.category?.replace('_', ' ')}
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
                                            <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200" title="Terverifikasi Desa">
                                                <CheckCircle2 size={10} className="text-emerald-700" /> Mitra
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
                                            <span className="text-[11px] text-gray-400 line-through">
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
        </section>
    );
}
