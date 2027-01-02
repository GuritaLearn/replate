import { useState, useMemo } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import { StatCard } from '@/Components/ui/Layout';
import { ProductStatusBadge, TxnStatusBadge, ModeBadge } from '@/Components/ui/Badge';
import ProductImage from '@/Components/ui/ProductImage';
import { formatTimeLeftShort } from '@/Utils/time';
import { Head, Link, usePage } from '@inertiajs/react';
import {
    Package,
    ArrowLeftRight,
    Leaf,
    TrendingUp,
    Clock,
    ShoppingBasket,
    ArrowRight,
    Receipt,
    Coins,
} from 'lucide-react';

function ProductRow({ product }) {
    return (
        <Link
            href={`/products/${product.id}`}
            className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
        >
            <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 bg-slate-100 border border-slate-200/80">
                <ProductImage
                    src={product.photo}
                    title={product.title}
                    category={product.category}
                    alt={product.title}
                    aspect="aspect-square"
                />
            </div>
            <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900 truncate group-hover:text-emerald-800 transition-colors">
                    {product.title}
                </p>
                <div className="flex items-center gap-1.5 mt-0.5">
                    <ModeBadge mode={product.transaction_mode} size="xs" />
                    {product.price && (
                        <span className="text-[11px] text-gray-600 font-medium">
                            Rp {(product.discounted_price || product.price).toLocaleString('id-ID')}
                        </span>
                    )}
                </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
                {['active', 'timeout_stage_1'].includes(product.status) && (
                    <span className="text-[11px] text-amber-700 flex items-center gap-0.5 font-semibold">
                        <Clock size={10} aria-hidden="true" />
                        {formatTimeLeftShort(product.timeout_at)}
                    </span>
                )}
                <ProductStatusBadge status={product.status} size="xs" />
            </div>
        </Link>
    );
}

function DashboardSection({ title, href, linkText = 'Lihat semua', filterControl = null, className = '', children }) {
    return (
        <div className={`bg-white rounded-2xl border border-gray-200 p-5 shadow-2xs ${className}`}>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <h2 className="text-sm font-bold text-gray-900">{title}</h2>
                <div className="flex items-center gap-3">
                    {filterControl}
                    {href && (
                        <Link
                            href={href}
                            className="text-xs text-emerald-800 hover:text-emerald-900 flex items-center gap-1 font-semibold focus-visible:outline-none focus-visible:underline"
                        >
                            {linkText} <ArrowRight size={13} aria-hidden="true" />
                        </Link>
                    )}
                </div>
            </div>
            {children}
        </div>
    );
}

function MiniFilterTabs({ options, value, onChange, label }) {
    return (
        <div role="tablist" aria-label={label} className="inline-flex bg-stone-100 p-0.5 rounded-lg border border-stone-200">
            {options.map((opt) => (
                <button
                    key={opt.value}
                    type="button"
                    role="tab"
                    aria-selected={value === opt.value}
                    onClick={() => onChange(opt.value)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 ${
                        value === opt.value
                            ? 'bg-white text-emerald-900 shadow-xs'
                            : 'text-gray-600 hover:text-gray-900'
                    }`}
                >
                    {opt.label}
                </button>
            ))}
        </div>
    );
}

const TXN_TYPE_LABEL = {
    sale: 'Jual beli',
    barter: 'Barter',
    donation: 'Donasi',
    partner_transfer: 'Mitra',
};

const TXN_STATUS_DOT = {
    pending:   'bg-amber-500',
    confirmed: 'bg-blue-600',
    completed: 'bg-emerald-600',
    cancelled: 'bg-gray-400',
};

export default function Dashboard({ stats, recentProducts = [], recentTransactions = [], incomingBarters = [] }) {
    const { auth } = usePage().props;
    const [productFilter, setProductFilter] = useState('all');
    const [txnFilter, setTxnFilter] = useState('all');

    const filteredProducts = useMemo(() => {
        if (productFilter === 'all') return recentProducts;
        if (productFilter === 'active') {
            return recentProducts.filter((p) => ['active', 'timeout_stage_1', 'timeout_stage_2'].includes(p.status));
        }
        return recentProducts.filter((p) => !['active', 'timeout_stage_1', 'timeout_stage_2'].includes(p.status));
    }, [recentProducts, productFilter]);

    const filteredTransactions = useMemo(() => {
        if (txnFilter === 'all') return recentTransactions;
        if (txnFilter === 'open') {
            return recentTransactions.filter((t) => ['pending', 'confirmed'].includes(t.status));
        }
        return recentTransactions.filter((t) => ['completed', 'cancelled', 'dispute_spoiled'].includes(t.status));
    }, [recentTransactions, txnFilter]);

    return (
        <AppLayout>
            <Head title="Dashboard" />

            <div className="max-w-6xl mx-auto">
                {/* Greeting */}
                <div className="mb-6">
                    <h1 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">
                        Halo, {auth.user.name}!
                    </h1>
                    <p className="text-sm text-gray-600 mt-0.5">
                        Ringkasan produk, transaksi, dan kontribusi penyelamatan pangan Anda di Replate.
                    </p>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-6">
                    <StatCard icon={Package}        label="Produk Aktif"        value={stats.myProducts}                                     color="green"  />
                    <StatCard icon={TrendingUp}     label="Total Transaksi"     value={stats.totalTransactions}                              color="blue"   />
                    <StatCard icon={Leaf}           label="Pangan Diselamatkan" value={(stats.totalWeightSaved / 1000).toFixed(1)} unit="kg" color="violet" />
                    <StatCard icon={ArrowLeftRight} label="Tawaran Barter"      value={stats.incomingBarterCount || 0}                       color="amber"  />
                    <StatCard icon={Coins}          label="RePoin"              value={stats.userPoints || 0} unit="poin"                    color="sky"    />
                </div>

                {/* Content grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {/* Produk aktif */}
                    <DashboardSection
                        title="Produk Terbaru Saya"
                        href="/my-products"
                        filterControl={
                            recentProducts.length > 0 && (
                                <MiniFilterTabs
                                    label="Filter status produk saya"
                                    value={productFilter}
                                    onChange={setProductFilter}
                                    options={[
                                        { value: 'all', label: 'Semua' },
                                        { value: 'active', label: 'Tayang' },
                                        { value: 'done', label: 'Selesai' },
                                    ]}
                                />
                            )
                        }
                    >
                        {filteredProducts.length > 0 ? (
                            <div className="divide-y divide-gray-100 -mx-1">
                                {filteredProducts.map((product) => (
                                    <ProductRow key={product.id} product={product} />
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8">
                                <Package size={32} className="mx-auto text-gray-400 mb-2" strokeWidth={1.5} aria-hidden="true" />
                                <p className="text-sm text-gray-600 mb-3">
                                    {recentProducts.length > 0 ? 'Tidak ada produk pada filter ini.' : 'Belum ada produk aktif.'}
                                </p>
                                <Link href="/products/create" className="text-sm text-emerald-800 hover:text-emerald-900 font-semibold">
                                    Upload produk pertama
                                </Link>
                            </div>
                        )}
                    </DashboardSection>

                    {/* Transaksi terbaru */}
                    <DashboardSection
                        title="Transaksi Terbaru"
                        href="/transactions"
                        filterControl={
                            recentTransactions.length > 0 && (
                                <MiniFilterTabs
                                    label="Filter status transaksi"
                                    value={txnFilter}
                                    onChange={setTxnFilter}
                                    options={[
                                        { value: 'all', label: 'Semua' },
                                        { value: 'open', label: 'Berjalan' },
                                        { value: 'done', label: 'Selesai' },
                                    ]}
                                />
                            )
                        }
                    >
                        {filteredTransactions.length > 0 ? (
                            <div className="space-y-1">
                                {filteredTransactions.map((t) => (
                                    <Link
                                        key={t.id}
                                        href={`/transactions/${t.id}`}
                                        className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
                                    >
                                        <div className={`w-2 h-2 rounded-full flex-shrink-0 ${TXN_STATUS_DOT[t.status] ?? 'bg-gray-400'}`} aria-hidden="true" />
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-semibold text-gray-900 truncate group-hover:text-emerald-800 transition-colors">
                                                {t.product?.title || 'Produk'}
                                            </p>
                                            <p className="text-xs text-gray-600">
                                                {TXN_TYPE_LABEL[t.type] ?? t.type}
                                                {t.price ? ` · Rp ${t.price.toLocaleString('id-ID')}` : ''}
                                            </p>
                                        </div>
                                        <TxnStatusBadge status={t.status} size="xs" />
                                    </Link>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8">
                                <Receipt size={32} className="mx-auto text-gray-400 mb-2" strokeWidth={1.5} aria-hidden="true" />
                                <p className="text-sm text-gray-600">
                                    {recentTransactions.length > 0 ? 'Tidak ada transaksi pada filter ini.' : 'Belum ada transaksi.'}
                                </p>
                            </div>
                        )}
                    </DashboardSection>

                    {/* Tawaran barter masuk */}
                    {incomingBarters.length > 0 && (
                        <DashboardSection title="Tawaran Barter Masuk" href="/barter" linkText="Lihat semua" className="lg:col-span-2">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                {incomingBarters.map((offer) => (
                                    <div key={offer.id} className="flex items-start gap-3 p-3.5 rounded-xl bg-violet-50/70 border border-violet-200">
                                        <div className="w-9 h-9 rounded-xl bg-violet-100 flex items-center justify-center text-violet-800 font-bold text-sm flex-shrink-0">
                                            {offer.offerer?.name?.charAt(0) || '?'}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm">
                                                <span className="font-semibold text-gray-900">{offer.offerer?.name}</span>
                                                <span className="text-gray-700"> menawarkan barter untuk </span>
                                                <span className="font-semibold text-gray-900">{offer.product?.title}</span>
                                            </p>
                                            <p className="text-xs text-violet-800 mt-0.5 truncate">"{offer.offer_description}"</p>
                                        </div>
                                        <Link
                                            href="/barter"
                                            className="inline-flex min-h-[36px] items-center text-xs px-3 py-1.5 bg-violet-700 text-white rounded-xl hover:bg-violet-800 transition flex-shrink-0 font-semibold"
                                        >
                                            Lihat
                                        </Link>
                                    </div>
                                ))}
                            </div>
                        </DashboardSection>
                    )}
                </div>

                {/* Mobile quick links */}
                <div className="grid grid-cols-2 gap-3 mt-4 lg:hidden">
                    <Link href="/marketplace" className="flex items-center gap-3 min-h-[44px] bg-white rounded-2xl border border-gray-200 p-4 hover:border-emerald-300 hover:shadow-sm transition">
                        <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center">
                            <ShoppingBasket size={18} className="text-emerald-700" aria-hidden="true" />
                        </div>
                        <span className="text-sm font-semibold text-gray-900">Marketplace</span>
                    </Link>
                    <Link href="/products/create" className="flex items-center gap-3 min-h-[44px] bg-white rounded-2xl border border-gray-200 p-4 hover:border-emerald-300 hover:shadow-sm transition">
                        <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center">
                            <Package size={18} className="text-emerald-700" aria-hidden="true" />
                        </div>
                        <span className="text-sm font-semibold text-gray-900">Upload</span>
                    </Link>
                </div>
            </div>
        </AppLayout>
    );
}
