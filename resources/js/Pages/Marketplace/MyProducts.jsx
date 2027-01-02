import { useState, useMemo } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import ConfirmModal from '@/Components/ConfirmModal';
import { ProductStatusBadge, ConditionBadge, ModeBadge } from '@/Components/ui/Badge';
import { EmptyState, SectionHeader } from '@/Components/ui/Layout';
import ProductImage from '@/Components/ui/ProductImage';
import { formatTimeLeftShort } from '@/Utils/time';
import { Head, Link, router } from '@inertiajs/react';
import {
    Package,
    Clock,
    Eye,
    Pencil,
    Trash2,
    Plus,
    Scale,
    ArrowLeftRight,
    Search,
    X,
} from 'lucide-react';

function ProductCard({ product, onDelete }) {
    const isActive = ['active', 'timeout_stage_1'].includes(product.status);
    const isDone   = ['sold', 'bartered', 'donated', 'transferred', 'expired'].includes(product.status);

    const priceDisplay = () => {
        if (product.transaction_mode === 'donate') return <span className="text-sm font-bold text-sky-700">Donasi</span>;
        if (!product.price) return <span className="text-sm font-bold text-violet-700">Barter</span>;
        if (product.discounted_price) return (
            <div className="flex items-baseline gap-1.5">
                <span className="text-sm font-bold text-amber-800">Rp {product.discounted_price.toLocaleString('id-ID')}</span>
                <span className="text-xs text-gray-600 font-normal">/{product.unit || 'satuan'}</span>
                <span className="text-xs text-gray-600 line-through">Rp {product.price.toLocaleString('id-ID')}</span>
            </div>
        );
        return (
            <div className="flex items-baseline gap-1">
                <span className="text-sm font-bold text-emerald-800">Rp {product.price.toLocaleString('id-ID')}</span>
                <span className="text-xs text-gray-600 font-normal">/{product.unit || 'satuan'}</span>
            </div>
        );
    };

    return (
        <div className={`bg-white rounded-2xl border overflow-hidden transition hover:shadow-xs ${isDone ? 'border-gray-200 opacity-80' : 'border-gray-200'}`}>
            <div className="flex flex-col sm:flex-row">
                {/* Thumbnail */}
                <div className="w-full h-40 sm:w-36 sm:h-36 flex-shrink-0 bg-slate-100">
                    <ProductImage
                        src={product.photo}
                        title={product.title}
                        category={product.category}
                        alt={product.title}
                        aspect="aspect-square"
                    />
                </div>

                {/* Info */}
                <div className="flex-1 p-4 flex flex-col justify-between min-w-0">
                    <div>
                        <div className="flex items-start justify-between gap-2 mb-2">
                            <Link href={`/products/${product.id}`} className="font-bold text-gray-900 truncate hover:text-emerald-800 transition text-sm sm:text-base">
                                {product.title}
                            </Link>
                            <ProductStatusBadge status={product.status} />
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 mb-2">
                            <ConditionBadge condition={product.condition} size="xs" />
                            <ModeBadge mode={product.transaction_mode} size="xs" />
                            <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                                Stok: {product.quantity || 1} {product.unit || 'satuan'}
                            </span>
                            {product.weight_grams > 0 && (
                                <span className="text-[11px] text-gray-600 flex items-center gap-0.5">
                                    <Scale size={11} aria-hidden="true" />
                                    {(product.weight_grams / 1000).toFixed(1)} kg
                                </span>
                            )}
                            {isActive && (
                                <span className="text-[11px] text-amber-800 flex items-center gap-1 font-semibold">
                                    <Clock size={11} aria-hidden="true" />
                                    {formatTimeLeftShort(product.timeout_at)}
                                </span>
                            )}
                        </div>

                        {priceDisplay()}

                        {product.barter_description && (
                            <p className="text-xs text-violet-700 mt-1.5 truncate flex items-center gap-1">
                                <ArrowLeftRight size={11} aria-hidden="true" />
                                {product.barter_description}
                            </p>
                        )}
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap items-center gap-2 mt-3">
                        <Link
                            href={`/products/${product.id}`}
                            className="min-h-[38px] inline-flex items-center gap-1.5 text-xs px-3 py-1.5 bg-gray-50 text-gray-700 rounded-xl hover:bg-gray-100 border border-gray-200 transition font-semibold"
                        >
                            <Eye size={13} aria-hidden="true" /> Lihat
                        </Link>
                        {product.status === 'active' && (
                            <>
                                <Link
                                    href={`/products/${product.id}/edit`}
                                    className="min-h-[38px] inline-flex items-center gap-1.5 text-xs px-3 py-1.5 bg-blue-50 text-blue-800 rounded-xl hover:bg-blue-100 border border-blue-200 transition font-semibold"
                                >
                                    <Pencil size={13} aria-hidden="true" /> Edit
                                </Link>
                                <button
                                    type="button"
                                    onClick={() => onDelete(product)}
                                    className="min-h-[38px] inline-flex items-center gap-1.5 text-xs px-3 py-1.5 bg-red-50 text-red-800 rounded-xl hover:bg-red-100 border border-red-200 transition font-semibold cursor-pointer"
                                >
                                    <Trash2 size={13} aria-hidden="true" /> Hapus
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function MyProducts({ products = [] }) {
    const [searchQuery, setSearchQuery] = useState('');
    const [statusTab, setStatusTab] = useState('all'); // 'all' | 'active' | 'done'
    const [modeFilter, setModeFilter] = useState('all'); // 'all' | 'sell' | 'barter' | 'donate'
    const [confirmModal, setConfirmModal] = useState({ show: false, title: '', message: '', onConfirm: () => {} });

    function handleDelete(product) {
        setConfirmModal({
            show: true,
            title: 'Hapus Produk',
            message: `Yakin ingin menghapus produk "${product.title}"?`,
            onConfirm: () => router.delete(`/products/${product.id}`),
        });
    }

    const filteredProducts = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return products.filter((p) => {
            const isActiveGroup = ['active', 'timeout_stage_1', 'timeout_stage_2'].includes(p.status);
            if (statusTab === 'active' && !isActiveGroup) return false;
            if (statusTab === 'done' && isActiveGroup) return false;
            if (modeFilter === 'sell' && !['sell', 'both'].includes(p.transaction_mode)) return false;
            if (modeFilter === 'barter' && !['barter', 'both'].includes(p.transaction_mode)) return false;
            if (modeFilter === 'donate' && p.transaction_mode !== 'donate') return false;
            if (!q) return true;
            return (p.title || '').toLowerCase().includes(q) || (p.description || '').toLowerCase().includes(q);
        });
    }, [products, searchQuery, statusTab, modeFilter]);

    const activeCount = useMemo(
        () => products.filter((p) => ['active', 'timeout_stage_1', 'timeout_stage_2'].includes(p.status)).length,
        [products]
    );
    const doneCount = products.length - activeCount;

    const activeProducts = filteredProducts.filter((p) => ['active', 'timeout_stage_1', 'timeout_stage_2'].includes(p.status));
    const doneProducts   = filteredProducts.filter((p) => ['sold', 'bartered', 'donated', 'transferred', 'timeout_stage_3', 'expired'].includes(p.status));

    return (
        <AppLayout>
            <Head title="Produk Saya" />
            <ConfirmModal
                show={confirmModal.show}
                title={confirmModal.title}
                message={confirmModal.message}
                confirmText="Hapus Produk"
                variant="danger"
                onConfirm={confirmModal.onConfirm}
                onClose={() => setConfirmModal((prev) => ({ ...prev, show: false }))}
            />

            <div className="max-w-4xl mx-auto space-y-5">
                <SectionHeader
                    title="Produk Saya"
                    subtitle={`${activeCount} tayang · ${doneCount} selesai dari ${products.length} total`}
                    action={
                        <Link href="/products/create" className="btn-primary min-h-[44px]">
                            <Plus size={16} aria-hidden="true" /> Upload Produk
                        </Link>
                    }
                />

                {products.length > 0 && (
                    <div className="bg-white rounded-2xl border border-gray-200 p-4 space-y-3 shadow-2xs">
                        <div className="flex flex-col sm:flex-row gap-3">
                            <div className="relative flex-1">
                                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" aria-hidden="true" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Cari produk saya..."
                                    aria-label="Cari produk saya"
                                    className="w-full min-h-[44px] pl-10 pr-10 py-2 text-sm border border-gray-200 rounded-xl text-gray-900 placeholder-gray-500 focus:outline-none focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700"
                                />
                                {searchQuery && (
                                    <button
                                        type="button"
                                        onClick={() => setSearchQuery('')}
                                        aria-label="Hapus kata pencarian"
                                        className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] flex items-center justify-center text-gray-600 hover:text-gray-900 cursor-pointer"
                                    >
                                        <X size={14} aria-hidden="true" />
                                    </button>
                                )}
                            </div>
                            <div className="inline-flex rounded-xl border border-gray-200 bg-gray-50 p-1 self-start sm:self-auto" role="group" aria-label="Filter status produk">
                                {[
                                    { id: 'all', label: `Semua (${products.length})` },
                                    { id: 'active', label: `Tayang (${activeCount})` },
                                    { id: 'done', label: `Selesai (${doneCount})` },
                                ].map((st) => (
                                    <button
                                        key={st.id}
                                        type="button"
                                        onClick={() => setStatusTab(st.id)}
                                        className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                                            statusTab === st.id ? 'bg-gray-900 text-white' : 'text-gray-700 hover:bg-white'
                                        }`}
                                    >
                                        {st.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-xs font-bold text-gray-600 mr-1">Mode:</span>
                            {[
                                { id: 'all', label: 'Semua' },
                                { id: 'sell', label: 'Jual Murah' },
                                { id: 'barter', label: 'Barter' },
                                { id: 'donate', label: 'Donasi' },
                            ].map((m) => (
                                <button
                                    key={m.id}
                                    type="button"
                                    onClick={() => setModeFilter(m.id)}
                                    className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                                        modeFilter === m.id
                                            ? 'bg-emerald-700 text-white border-emerald-700'
                                            : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                                    }`}
                                >
                                    {m.label}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {filteredProducts.length > 0 ? (
                    <div className="space-y-8">
                        {activeProducts.length > 0 && (
                            <div>
                                <p className="text-xs font-bold text-gray-600 uppercase tracking-widest mb-3">
                                    Sedang Tayang ({activeProducts.length})
                                </p>
                                <div className="space-y-3">
                                    {activeProducts.map((product) => (
                                        <ProductCard key={product.id} product={product} onDelete={handleDelete} />
                                    ))}
                                </div>
                            </div>
                        )}

                        {doneProducts.length > 0 && (
                            <div>
                                <p className="text-xs font-bold text-gray-600 uppercase tracking-widest mb-3">
                                    Selesai ({doneProducts.length})
                                </p>
                                <div className="space-y-3">
                                    {doneProducts.map((product) => (
                                        <ProductCard key={product.id} product={product} onDelete={handleDelete} />
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                ) : products.length > 0 ? (
                    <div className="text-center py-12 px-4 bg-white rounded-2xl border border-gray-200">
                        <p className="text-sm font-bold text-gray-800">Tidak ada produk yang cocok dengan filter.</p>
                        <button
                            type="button"
                            onClick={() => {
                                setSearchQuery('');
                                setStatusTab('all');
                                setModeFilter('all');
                            }}
                            className="mt-3 min-h-[40px] px-4 py-2 bg-emerald-700 text-white text-xs font-bold rounded-xl hover:bg-emerald-800 transition cursor-pointer"
                        >
                            Reset filter
                        </button>
                    </div>
                ) : (
                    <EmptyState
                        icon={Package}
                        title="Belum ada produk diunggah"
                        description="Mulai kurangi food waste dengan upload produk pertama"
                        action={
                            <Link href="/products/create" className="btn-primary min-h-[44px]">
                                <Plus size={16} aria-hidden="true" /> Upload Produk Pertama
                            </Link>
                        }
                    />
                )}
            </div>
        </AppLayout>
    );
}
