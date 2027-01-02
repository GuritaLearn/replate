import NavbarLayout from '@/Layouts/NavbarLayout';
import AppLayout from '@/Layouts/AppLayout';
import ProductImage from '@/Components/ui/ProductImage';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState, useMemo } from 'react';
import { formatTimeLeftShort } from '@/Utils/time';
import { CATEGORY_OPTIONS, CONDITION_OPTIONS, getCategoryLabel } from '@/Utils/productMeta';
import {
    Search,
    Clock,
    MapPin,
    ShoppingBasket,
    Plus,
    X,
    Filter,
    ArrowUpDown,
    CheckCircle2,
    ChevronDown,
    ChevronUp,
    SlidersHorizontal,
    ArrowLeft,
    ArrowRight,
    Building,
    Home,
    Coins,
    Star,
    Utensils,
    Sprout,
} from 'lucide-react';

// ─── Constants ───────────────────────────────────────────────────────────────

const CONDITION_MAP = {
    layak_konsumsi:    { label: 'Siap Konsumsi',  style: 'text-green-700 bg-green-50 border-green-200' },
    layak_olah:        { label: 'Perlu Dimasak',   style: 'text-amber-700 bg-amber-50 border-amber-200' },
    layak_pakan_kompos:{ label: 'Pakan Hewan / Kompos', style: 'text-orange-700 bg-orange-50 border-orange-200' },
};

const SORT_OPTIONS = [
    { value: 'newest',     label: 'Terbaru' },
    { value: 'timeout',    label: 'Segera Kedaluwarsa' },
    { value: 'price_low',  label: 'Harga: Terendah' },
    { value: 'price_high', label: 'Harga: Tertinggi' },
];

// ─── ProductCard ──────────────────────────────────────────────────────────────

function ProductCard({ product }) {
    const isDiscounted = product.status === 'timeout_stage_1';
    const cond = CONDITION_MAP[product.condition] ?? { label: product.condition, style: 'text-gray-700 bg-gray-100 border-gray-200' };
    const isDropPoint = product.pickup_type === 'drop_point';
    const rep = product.seller_reputation;
    const sellerPoints = rep?.points ?? product.user?.points ?? 0;
    const ratingAvg = rep?.rating_avg ?? 0;
    const ratingCount = rep?.rating_count ?? 0;
    const levelTitle = rep?.level_title || 'Warga Peduli';

    return (
        <Link
            href={`/products/${product.id}`}
            className="group bg-white rounded-2xl border border-gray-200 overflow-hidden hover:shadow-md hover:border-emerald-500 transition duration-150 flex flex-col justify-between shadow-xs"
        >
            <div>
                {/* Photo container */}
                <div className="relative aspect-square bg-gray-100 overflow-hidden">
                    <ProductImage
                        src={product.photo}
                        alt={product.title}
                        aspect="aspect-square"
                    />

                    {/* Mode / Diskon Tag */}
                    <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5 z-10">
                        {isDiscounted && (
                            <span className="text-xs font-bold px-2.5 py-1 bg-red-600 text-white rounded-lg shadow-xs">
                                Diskon 25%
                            </span>
                        )}
                        {product.transaction_mode === 'donate' && (
                            <span className="text-xs font-bold px-2.5 py-1 bg-blue-600 text-white rounded-lg shadow-xs">
                                Donasi
                            </span>
                        )}
                        {product.transaction_mode === 'barter' && (
                            <span className="text-xs font-bold px-2.5 py-1 bg-purple-600 text-white rounded-lg shadow-xs">
                                Barter
                            </span>
                        )}
                    </div>

                    {/* Countdown Timer */}
                    <div className="absolute bottom-2.5 right-2.5 z-10">
                        <span className="text-xs font-semibold px-2.5 py-1 bg-black/75 backdrop-blur-sm text-white rounded-lg flex items-center gap-1.5 shadow-xs">
                            <Clock size={12} className="text-amber-300" />
                            {formatTimeLeftShort(product.timeout_at)}
                        </span>
                    </div>
                </div>

                {/* Body */}
                <div className="p-4 space-y-2">
                    <div className="flex items-center justify-between gap-1.5 flex-wrap">
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-md border ${cond.style}`}>
                            {cond.label}
                        </span>
                        <span className="text-[11px] font-medium text-stone-600 bg-stone-100 px-2 py-0.5 rounded-md flex items-center gap-1">
                            {isDropPoint ? <Building size={11} className="text-emerald-700" /> : <Home size={11} className="text-stone-500" />}
                            <span>{isDropPoint ? 'Posko BUMDes' : 'Ambil di Rumah'}</span>
                        </span>
                    </div>

                    <h3 className="text-sm sm:text-base font-bold text-gray-900 line-clamp-2 group-hover:text-emerald-700 transition leading-snug">
                        {product.title}
                    </h3>

                    <div className="flex items-center justify-between gap-1.5 text-xs text-gray-600 pt-1">
                        <div className="flex items-center gap-1.5 truncate">
                            {product.desa && (
                                <span className="flex items-center gap-1 truncate text-xs font-medium text-gray-700">
                                    <MapPin size={13} className="text-emerald-600 flex-shrink-0" />
                                    <span>Desa {product.desa}</span>
                                </span>
                            )}
                            {product.weight_grams > 0 && (
                                <span className="flex items-center gap-0.5 text-xs text-gray-500 font-medium">
                                    • {(product.weight_grams / 1000).toFixed(1)} kg
                                </span>
                            )}
                        </div>

                        {product.user?.role === 'verified_seller' && (
                            <span
                                className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded shrink-0"
                                title="Penjual Olahan Terverifikasi BUMDes / P-IRT"
                            >
                                <CheckCircle2 size={11} className="text-emerald-700" />
                                Terverifikasi
                            </span>
                        )}
                    </div>

                    {/* Reputasi & RePoin Penjual */}
                    {product.user && (
                        <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-gray-100 text-[11px]">
                            <span className="text-gray-700 font-medium truncate" title={`${product.user.name} (${levelTitle})`}>
                                {product.user.name}
                            </span>
                            <div className="flex items-center gap-1.5 shrink-0">
                                {ratingCount > 0 && (
                                    <span className="inline-flex items-center gap-0.5 font-semibold text-gray-800" title={`${ratingAvg} dari ${ratingCount} ulasan`}>
                                        <Star size={11} className="text-amber-500 fill-amber-400" />
                                        {Number(ratingAvg).toFixed(1)}
                                    </span>
                                )}
                                <span
                                    className="inline-flex items-center gap-1 font-bold text-amber-800 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded"
                                    title={`Reputasi: ${sellerPoints} RePoin (${levelTitle})`}
                                >
                                    <Coins size={10} className="text-amber-700" />
                                    {sellerPoints} RePoin
                                </span>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Price section */}
            <div className="p-4 pt-0 border-t border-gray-100 mt-2">
                <div className="pt-3">
                    {product.transaction_mode === 'donate' ? (
                        <span className="text-base font-bold text-blue-600">Gratis</span>
                    ) : !product.price && product.transaction_mode === 'barter' ? (
                        <span className="text-base font-bold text-purple-600">Barter</span>
                    ) : product.discounted_price ? (
                        <div className="flex items-baseline gap-2 flex-wrap">
                            <span className="text-base font-bold text-red-700">
                                Rp {product.discounted_price.toLocaleString('id-ID')}
                            </span>
                            <span className="text-xs text-gray-600 line-through">
                                Rp {product.price.toLocaleString('id-ID')}
                            </span>
                            <span className="text-xs text-gray-600 font-medium">/{product.unit || 'satuan'}</span>
                        </div>
                    ) : (
                        <div className="flex items-baseline gap-1">
                            <span className="text-base font-bold text-gray-900">
                                Rp {(product.price ?? 0).toLocaleString('id-ID')}
                            </span>
                            <span className="text-xs text-gray-600 font-medium">/{product.unit || 'satuan'}</span>
                        </div>
                    )}
                </div>
            </div>
        </Link>
    );
}

// ─── FilterPill ───────────────────────────────────────────────────────────────

function FilterPill({ active, color = 'emerald', onClick, children }) {
    const colors = {
        emerald: active ? 'bg-emerald-700 text-white border-emerald-700 font-bold shadow-xs' : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100',
        purple:  active ? 'bg-purple-700 text-white border-purple-700 font-bold shadow-xs'  : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100',
        blue:    active ? 'bg-blue-700 text-white border-blue-700 font-bold shadow-xs'      : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100',
        gray:    active ? 'bg-gray-900 text-white border-gray-900 font-bold shadow-xs'      : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100',
        amber:   active ? 'bg-amber-700 text-white border-amber-700 font-bold shadow-xs'    : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100',
        orange:  active ? 'bg-orange-700 text-white border-orange-700 font-bold shadow-xs'  : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100',
    };
    return (
        <button
            type="button"
            onClick={onClick}
            className={`min-h-[38px] px-3 py-1.5 rounded-lg border text-xs whitespace-nowrap transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 ${colors[color]}`}
        >
            {children}
        </button>
    );
}

// ─── Pagination ───────────────────────────────────────────────────────────────

function Pagination({ links, meta }) {
    if (!meta || meta.last_page <= 1) return null;

    const { current_page, last_page, from, to, total } = meta;

    // Laravel's `links` array: [{ url, label, active }, ...]
    // Filter out prev/next arrows: we handle those manually
    const pageLinks = (links ?? []).filter(
        (l) => l.label !== '&laquo; Previous' && l.label !== 'Next &raquo;'
    );

    const prevUrl = (links ?? []).find((l) => l.label === '&laquo; Previous')?.url;
    const nextUrl = (links ?? []).find((l) => l.label === 'Next &raquo;')?.url;

    function go(url) {
        if (url) router.get(url, {}, { preserveScroll: true, preserveState: true });
    }

    return (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
            <p className="text-xs text-gray-500">
                Menampilkan <span className="font-semibold text-gray-700">{from}–{to}</span> dari{' '}
                <span className="font-semibold text-gray-700">{total}</span> produk
            </p>

            <div className="flex items-center gap-1.5">
                {/* Prev */}
                <button
                    disabled={!prevUrl}
                    onClick={() => go(prevUrl)}
                    className="flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 text-xs font-semibold rounded-xl border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
                >
                    <ArrowLeft size={14} /> Sebelumnya
                </button>

                {/* Page numbers */}
                <div className="flex items-center gap-1">
                    {pageLinks.map((link, idx) =>
                        link.label === '...' ? (
                            <span key={`ellipsis-${idx}`} className="px-2 text-xs text-gray-600">…</span>
                        ) : (
                            <button
                                key={link.label}
                                disabled={link.active || !link.url}
                                onClick={() => go(link.url)}
                                className={`min-w-[44px] min-h-[44px] px-2 text-xs font-bold rounded-lg border transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 ${
                                    link.active
                                        ? 'bg-emerald-700 text-white border-emerald-700 cursor-default'
                                        : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                                }`}
                            >
                                {link.label}
                            </button>
                        )
                    )}
                </div>

                {/* Next */}
                <button
                    disabled={!nextUrl}
                    onClick={() => go(nextUrl)}
                    className="flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 text-xs font-semibold rounded-xl border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
                >
                    Berikutnya <ArrowRight size={14} />
                </button>
            </div>
        </div>
    );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function Index({
    products,
    filters,
    scopeCounts = { konsumsi: 0, pakan_kompos: 0 },
    availableKecamatan = [],
    availableVillages = [],
    currentVillage = null,
    currentKecamatan = null,
    userVillage = null,
    userKecamatan = null,
    isUserVillage = false,
}) {
    const { auth } = usePage().props;
    const [search, setSearch]           = useState(filters.search || '');
    const [localSort, setLocalSort]     = useState(filters.sort || 'newest');
    const [filterOpen, setFilterOpen]   = useState(false);
    const isLoggedIn = !!auth?.user;

    const displayedProducts = useMemo(() => {
        const list = Array.isArray(products.data) ? [...products.data] : [];
        const q = search.trim().toLowerCase();

        const filtered = q
            ? list.filter((p) => {
                  const title = (p.title || '').toLowerCase();
                  const desc = (p.description || '').toLowerCase();
                  const desa = (p.desa || '').toLowerCase();
                  const seller = (p.user?.name || '').toLowerCase();
                  return title.includes(q) || desc.includes(q) || desa.includes(q) || seller.includes(q);
              })
            : list;

        return filtered.sort((a, b) => {
            if (localSort === 'price_low') {
                return (a.discounted_price ?? a.price ?? 0) - (b.discounted_price ?? b.price ?? 0);
            }
            if (localSort === 'price_high') {
                return (b.discounted_price ?? b.price ?? 0) - (a.discounted_price ?? a.price ?? 0);
            }
            if (localSort === 'timeout') {
                const ta = a.timeout_at ? new Date(a.timeout_at).getTime() : Number.MAX_SAFE_INTEGER;
                const tb = b.timeout_at ? new Date(b.timeout_at).getTime() : Number.MAX_SAFE_INTEGER;
                return ta - tb;
            }
            return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime();
        });
    }, [products.data, search, localSort]);

    function handleSortChange(nextSort) {
        setLocalSort(nextSort);
        if ((products.meta?.last_page ?? 1) > 1) {
            handleFilter('sort', nextSort);
        }
    }

    function handleFilter(key, value) {
        router.get('/marketplace', { ...filters, [key]: value || undefined, page: undefined }, {
            preserveState: true,
            preserveScroll: true,
        });
    }

    function handleVillageChange(value) {
        if (value === 'all') {
            router.get('/marketplace', {
                ...filters,
                kecamatan: currentKecamatan || undefined,
                desa: 'all',
                page: undefined,
            }, {
                preserveState: true,
                preserveScroll: true,
            });
            return;
        }

        const [kecamatan, desa] = JSON.parse(value);
        router.get('/marketplace', { ...filters, kecamatan, desa, page: undefined }, {
            preserveState: true,
            preserveScroll: true,
        });
    }

    function handleSearch(e) {
        e.preventDefault();
        router.get('/marketplace', { ...filters, search: search || undefined, page: undefined }, {
            preserveState: true,
            preserveScroll: true,
        });
    }

    const currentScope = filters.scope || 'konsumsi';

    function handleScopeChange(newScope) {
        router.get('/marketplace', {
            ...filters,
            scope: newScope,
            category: undefined,
            condition: undefined,
            page: undefined,
        }, {
            preserveState: true,
            preserveScroll: true,
        });
    }

    function clearFilters() {
        router.get('/marketplace', { scope: currentScope }, { preserveState: true });
        setSearch('');
        setLocalSort('newest');
    }

    const visibleCategories = currentScope === 'pakan_kompos'
        ? CATEGORY_OPTIONS.filter((cat) => cat.value === 'sisa_organik')
        : CATEGORY_OPTIONS.filter((cat) => cat.value !== 'sisa_organik');
    const visibleConditions = currentScope === 'pakan_kompos'
        ? CONDITION_OPTIONS.filter((cond) => cond.value === 'layak_pakan_kompos')
        : CONDITION_OPTIONS.filter((cond) => cond.value !== 'layak_pakan_kompos');

    const hasActiveFilters = filters.category || filters.condition || filters.mode || filters.kecamatan || filters.search || filters.sort || (filters.desa && filters.desa !== 'all');
    const totalCount = products.total ?? products.data?.length ?? 0;
    const activeFilterCount = [filters.category, filters.condition, filters.mode, filters.kecamatan, filters.search, filters.sort, (filters.desa && filters.desa !== 'all' ? filters.desa : null)].filter(Boolean).length;

    // Filter list desa berdasarkan kecamatan yang sedang dipilih (jika ada)
    const filteredVillages = currentKecamatan
        ? availableVillages.filter((v) => v.kecamatan === currentKecamatan)
        : [];
    const showUserVillage = userVillage && currentKecamatan === userKecamatan;
    const selectedVillageValue = !currentKecamatan
        ? ''
        : currentVillage && currentVillage !== 'all'
        ? JSON.stringify([currentKecamatan || '', currentVillage])
        : 'all';

    const Layout = isLoggedIn ? AppLayout : NavbarLayout;

    return (
        <Layout title="Marketplace">
            <Head title="Marketplace | Replate" />

            <div className="w-full space-y-5">

                {/* ── Header ── */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2 flex-wrap">
                            <h1 className="text-2xl font-bold text-gray-900">Katalog Pangan Tersedia</h1>
                            {currentVillage && currentVillage !== 'all' ? (
                                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 flex items-center gap-1">
                                    <MapPin size={12} /> Desa {currentVillage}{currentKecamatan ? `, Kec. ${currentKecamatan}` : ''}
                                    {isUserVillage && <span className="font-bold text-[10px] text-emerald-900 bg-emerald-200/80 px-1.5 py-0.2 rounded ml-0.5">Desa Saya</span>}
                                </span>
                            ) : (
                                <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-stone-100 text-stone-700 flex items-center gap-1">
                                    <MapPin size={12} /> Seluruh Wilayah
                                </span>
                            )}
                        </div>
                        <p className="text-xs sm:text-sm text-gray-600 mt-1">
                            {totalCount} produk pangan siap diselamatkan di wilayah ini
                        </p>
                    </div>

                    {isLoggedIn && auth?.user?.role !== 'admin' && auth?.user?.role !== 'partner' && (
                        <Link
                            href="/products/create"
                            className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-700 text-white text-xs sm:text-sm font-bold rounded-xl hover:bg-emerald-800 transition self-start sm:self-auto shadow-xs active:scale-[0.98]"
                        >
                            <Plus size={16} /> Pasang Pangan Berlebih
                        </Link>
                    )}
                </div>

                {/* ── Scope Tabs: Pangan Konsumsi vs Pakan & Kompos ── */}
                <div role="tablist" aria-label="Kategori katalog marketplace" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                        type="button"
                        role="tab"
                        aria-selected={currentScope === 'konsumsi'}
                        onClick={() => handleScopeChange('konsumsi')}
                        className={`flex items-center justify-between gap-3 p-4 rounded-2xl border text-left transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                            currentScope === 'konsumsi'
                                ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                                : 'bg-white text-gray-800 border-gray-200 hover:border-emerald-300 hover:bg-emerald-50/40'
                        }`}
                    >
                        <div className="flex items-center gap-3 min-w-0">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                                currentScope === 'konsumsi' ? 'bg-white/15 text-white' : 'bg-emerald-50 text-emerald-700'
                            }`}>
                                <Utensils size={18} />
                            </div>
                            <div className="min-w-0">
                                <p className="text-sm font-bold truncate">Pangan Konsumsi Manusia</p>
                                <p className={`text-xs truncate ${currentScope === 'konsumsi' ? 'text-emerald-100' : 'text-gray-600'}`}>
                                    Siap makan, roti, sayur, buah &amp; olahan UMKM
                                </p>
                            </div>
                        </div>
                        <span className={`px-2.5 py-1 rounded-lg text-xs font-bold shrink-0 ${
                            currentScope === 'konsumsi' ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-800'
                        }`}>
                            {scopeCounts.konsumsi ?? 0}
                        </span>
                    </button>

                    <button
                        type="button"
                        role="tab"
                        aria-selected={currentScope === 'pakan_kompos'}
                        onClick={() => handleScopeChange('pakan_kompos')}
                        className={`flex items-center justify-between gap-3 p-4 rounded-2xl border text-left transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 ${
                            currentScope === 'pakan_kompos'
                                ? 'bg-amber-800 text-white border-amber-800 shadow-xs'
                                : 'bg-white text-gray-800 border-gray-200 hover:border-amber-300 hover:bg-amber-50/40'
                        }`}
                    >
                        <div className="flex items-center gap-3 min-w-0">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                                currentScope === 'pakan_kompos' ? 'bg-white/15 text-white' : 'bg-amber-50 text-amber-800'
                            }`}>
                                <Sprout size={18} />
                            </div>
                            <div className="min-w-0">
                                <p className="text-sm font-bold truncate">Pakan Ternak &amp; Bahan Kompos</p>
                                <p className={`text-xs truncate ${currentScope === 'pakan_kompos' ? 'text-amber-100' : 'text-gray-600'}`}>
                                    Sisa organik &amp; pakan non-konsumsi manusia
                                </p>
                            </div>
                        </div>
                        <span className={`px-2.5 py-1 rounded-lg text-xs font-bold shrink-0 ${
                            currentScope === 'pakan_kompos' ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-800'
                        }`}>
                            {scopeCounts.pakan_kompos ?? 0}
                        </span>
                    </button>
                </div>

                {/* ── Search + Filter panel ── */}
                <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">

                    {/* Search row */}
                    <div className="p-4 sm:p-5 flex gap-2.5">
                        <form onSubmit={handleSearch} className="flex-1 flex gap-2.5">
                            <div className="flex-1 relative">
                                <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" aria-hidden="true" />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    aria-label="Cari produk pangan"
                                    placeholder="Cari nasi kotak, sayuran, roti, jagung..."
                                    className="w-full min-h-[44px] pl-10 pr-9 py-2.5 border border-gray-300 rounded-xl text-xs sm:text-sm text-gray-900 placeholder-gray-500 focus:outline-none focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700"
                                />
                                {search && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSearch('');
                                            if (filters.search) handleFilter('search', '');
                                        }}
                                        aria-label="Hapus kata pencarian"
                                        className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[32px] min-h-[32px] flex items-center justify-center text-gray-600 hover:text-gray-900 rounded-lg"
                                    >
                                        <X size={15} aria-hidden="true" />
                                    </button>
                                )}
                            </div>
                            <button
                                type="submit"
                                className="min-h-[44px] px-5 py-2.5 bg-emerald-700 text-white text-xs sm:text-sm font-bold rounded-xl hover:bg-emerald-800 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
                            >
                                Cari
                            </button>
                        </form>

                        {/* Toggle filter panel */}
                        <button
                            type="button"
                            onClick={() => setFilterOpen(!filterOpen)}
                            className={`relative min-h-[44px] flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 ${
                                filterOpen || activeFilterCount > 0
                                    ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                                    : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                            }`}
                            title="Filter"
                        >
                            <SlidersHorizontal size={16} aria-hidden="true" />
                            <span className="hidden sm:inline">Filter</span>
                            {activeFilterCount > 0 && (
                                <span className="absolute -top-1.5 -right-1.5 w-4 h-4 text-[10px] font-black bg-emerald-700 text-white rounded-full flex items-center justify-center">
                                    {activeFilterCount}
                                </span>
                            )}
                            {filterOpen ? <ChevronUp size={14} aria-hidden="true" /> : <ChevronDown size={14} aria-hidden="true" />}
                        </button>
                    </div>

                    {/* Collapsible filter panel */}
                    {filterOpen && (
                        <div className="border-t border-gray-100 px-4 sm:px-5 pb-5 pt-4 space-y-4">

                            {/* Row 1: Kategori */}
                            <div className="space-y-2">
                                <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Kategori</p>
                                <div className="flex flex-wrap gap-2">
                                    <FilterPill active={!filters.category} color="emerald" onClick={() => handleFilter('category', '')}>Semua</FilterPill>
                                    {visibleCategories.map((cat) => (
                                        <FilterPill
                                            key={cat.value}
                                            active={filters.category === cat.value}
                                            color="emerald"
                                            onClick={() => handleFilter('category', cat.value)}
                                        >
                                            {cat.label}
                                        </FilterPill>
                                    ))}
                                </div>
                            </div>

                            {/* Row 2: Kondisi */}
                            <div className="space-y-2">
                                <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Kondisi</p>
                                <div className="flex flex-wrap gap-2">
                                    <FilterPill active={!filters.condition} color="emerald" onClick={() => handleFilter('condition', '')}>Semua</FilterPill>
                                    {visibleConditions.map((cond) => (
                                        <FilterPill
                                            key={cond.value}
                                            active={filters.condition === cond.value}
                                            color={cond.value === 'layak_olah' ? 'amber' : cond.value === 'layak_pakan_kompos' ? 'orange' : 'emerald'}
                                            onClick={() => handleFilter('condition', cond.value)}
                                        >
                                            {cond.short_label}
                                        </FilterPill>
                                    ))}
                                </div>
                            </div>

                            {/* Row 3: Mode transaksi */}
                            <div className="space-y-2">
                                <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Mode Transaksi</p>
                                <div className="flex flex-wrap gap-2">
                                    <FilterPill active={!filters.mode} color="gray" onClick={() => handleFilter('mode', '')}>Semua</FilterPill>
                                    <FilterPill active={filters.mode === 'sell'} color="emerald" onClick={() => handleFilter('mode', 'sell')}>Jual Beli</FilterPill>
                                    <FilterPill active={filters.mode === 'barter'} color="purple" onClick={() => handleFilter('mode', 'barter')}>Barter</FilterPill>
                                    <FilterPill active={filters.mode === 'donate'} color="blue" onClick={() => handleFilter('mode', 'donate')}>Donasi</FilterPill>
                                </div>
                            </div>

                            {/* Row 4: Kecamatan + Desa + Urutkan (side by side in 3 columns on sm+) */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                {/* Kecamatan dropdown */}
                                <div className="space-y-2">
                                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wide flex items-center gap-1.5">
                                        <Filter size={12} /> Kecamatan
                                    </p>
                                    <div className="relative">
                                        <select
                                            value={currentKecamatan || ''}
                                            onChange={(e) => {
                                                const newKec = e.target.value;
                                                router.get('/marketplace', {
                                                    ...filters,
                                                    kecamatan: newKec || undefined,
                                                    desa: 'all',
                                                    page: undefined,
                                                }, {
                                                    preserveState: true,
                                                    preserveScroll: true,
                                                });
                                            }}
                                            aria-label="Filter berdasarkan kecamatan"
                                            className="w-full appearance-none pl-3 pr-8 py-2.5 border border-gray-300 rounded-xl text-xs text-gray-800 bg-white focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 cursor-pointer"
                                        >
                                            <option value="">Semua Kecamatan</option>
                                            {availableKecamatan.map((kec) => (
                                                <option key={kec} value={kec}>{kec}</option>
                                            ))}
                                        </select>
                                        <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 pointer-events-none" aria-hidden="true" />
                                    </div>
                                </div>

                                {/* Desa dropdown (berada tepat di samping Kecamatan) */}
                                <div className="space-y-2">
                                    <p className="text-xs font-bold text-gray-600 uppercase tracking-wide flex items-center gap-1.5">
                                        <MapPin size={12} aria-hidden="true" /> Desa / Kelurahan
                                    </p>
                                    <div className="relative">
                                        <select
                                            value={selectedVillageValue}
                                            onChange={(e) => handleVillageChange(e.target.value)}
                                            disabled={!currentKecamatan}
                                            aria-label="Filter berdasarkan desa atau kelurahan"
                                            className="w-full appearance-none pl-3 pr-8 py-2.5 border border-gray-300 rounded-xl text-xs text-gray-800 bg-white focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 cursor-pointer disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-600"
                                        >
                                            {!currentKecamatan ? (
                                                <option value="">Pilih kecamatan dahulu</option>
                                            ) : (
                                                <option value="all">Semua Desa di {currentKecamatan}</option>
                                            )}
                                            {showUserVillage && (
                                                <option value={JSON.stringify([userKecamatan || '', userVillage])}>
                                                    Desa Saya ({userVillage})
                                                </option>
                                            )}
                                            {filteredVillages
                                                .filter((v) => !showUserVillage || v.desa !== userVillage)
                                                .map((v) => (
                                                    <option
                                                        key={JSON.stringify([v.kecamatan, v.desa])}
                                                        value={JSON.stringify([v.kecamatan, v.desa])}
                                                    >
                                                        Desa {v.desa} ({v.kecamatan})
                                                    </option>
                                                ))}
                                        </select>
                                        <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 pointer-events-none" aria-hidden="true" />
                                    </div>
                                </div>

                                {/* Sort dropdown */}
                                <div className="space-y-2">
                                    <p className="text-xs font-bold text-gray-600 uppercase tracking-wide flex items-center gap-1.5">
                                        <ArrowUpDown size={12} aria-hidden="true" /> Urutkan
                                    </p>
                                    <div className="relative">
                                        <select
                                            value={localSort}
                                            onChange={(e) => handleSortChange(e.target.value)}
                                            aria-label="Urutkan produk"
                                            className="w-full appearance-none pl-3 pr-8 py-2.5 border border-gray-300 rounded-xl text-xs text-gray-800 bg-white focus:outline-none focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700 cursor-pointer"
                                        >
                                            {SORT_OPTIONS.map((o) => (
                                                <option key={o.value} value={o.value}>{o.label}</option>
                                            ))}
                                        </select>
                                        <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" aria-hidden="true" />
                                    </div>
                                </div>
                            </div>

                            {/* Reset */}
                            {hasActiveFilters && (
                                <div className="pt-1">
                                    <button
                                        onClick={clearFilters}
                                        className="flex items-center gap-1.5 text-xs font-bold text-red-600 hover:underline"
                                    >
                                        <X size={13} /> Reset semua filter
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Active filter summary chips (shown below search when panel is closed) */}
                    {!filterOpen && hasActiveFilters && (
                        <div className="border-t border-gray-100 px-4 sm:px-5 py-2.5 flex flex-wrap items-center gap-2">
                            <span className="text-xs text-gray-500 font-medium">Filter aktif:</span>
                            {filters.search && (
                                <span className="inline-flex items-center gap-1 text-xs bg-emerald-100 text-emerald-800 font-semibold px-2.5 py-1 rounded-lg">
                                    "{filters.search}"
                                    <button onClick={() => handleFilter('search', '')} aria-label="Hapus filter pencarian" className="focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-emerald-600 rounded"><X size={11} aria-hidden="true" /></button>
                                </span>
                            )}
                            {filters.category && (
                                <span className="inline-flex items-center gap-1 text-xs bg-emerald-100 text-emerald-800 font-semibold px-2.5 py-1 rounded-lg">
                                    {getCategoryLabel(filters.category)}
                                    <button onClick={() => handleFilter('category', '')} aria-label="Hapus filter kategori" className="focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-emerald-600 rounded"><X size={11} aria-hidden="true" /></button>
                                </span>
                            )}
                            {filters.condition && (
                                <span className="inline-flex items-center gap-1 text-xs bg-amber-100 text-amber-800 font-semibold px-2.5 py-1 rounded-lg">
                                    {CONDITION_MAP[filters.condition]?.label ?? filters.condition}
                                    <button onClick={() => handleFilter('condition', '')} aria-label="Hapus filter kondisi" className="focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-600 rounded"><X size={11} aria-hidden="true" /></button>
                                </span>
                            )}
                            {filters.mode && (
                                <span className="inline-flex items-center gap-1 text-xs bg-purple-100 text-purple-800 font-semibold px-2.5 py-1 rounded-lg">
                                    {filters.mode}
                                    <button onClick={() => handleFilter('mode', '')} aria-label="Hapus filter mode transaksi" className="focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-purple-600 rounded"><X size={11} aria-hidden="true" /></button>
                                </span>
                            )}
                            {filters.kecamatan && (
                                <span className="inline-flex items-center gap-1 text-xs bg-blue-100 text-blue-900 font-semibold px-2.5 py-1 rounded-lg">
                                    <MapPin size={12} aria-hidden="true" />
                                    Kec. {filters.kecamatan}
                                    <button type="button" onClick={() => handleFilter('kecamatan', '')} aria-label="Hapus filter kecamatan" className="focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-700 rounded"><X size={11} aria-hidden="true" /></button>
                                </span>
                            )}
                            {filters.desa && filters.desa !== 'all' && (
                                <span className="inline-flex items-center gap-1 text-xs bg-emerald-100 text-emerald-900 font-semibold px-2.5 py-1 rounded-lg">
                                    <Home size={12} aria-hidden="true" />
                                    Desa {filters.desa}
                                    <button type="button" onClick={() => handleFilter('desa', 'all')} aria-label="Hapus filter desa" className="focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-emerald-700 rounded"><X size={11} aria-hidden="true" /></button>
                                </span>
                            )}
                            <button
                                type="button"
                                onClick={clearFilters}
                                aria-label="Reset semua filter"
                                className="ml-auto text-xs text-red-700 hover:underline font-bold flex items-center gap-1 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-red-600 rounded"
                            >
                                <X size={13} aria-hidden="true" /> Reset
                            </button>
                        </div>
                    )}
                </div>

                {/* ── Products Grid ── */}
                {displayedProducts.length > 0 ? (
                    <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
                            {displayedProducts.map((product) => (
                                <ProductCard key={product.id} product={product} />
                            ))}
                        </div>

                        {/* Pagination */}
                        <Pagination links={products.links} meta={products.meta} />
                    </>
                ) : (
                    <div className="bg-white rounded-2xl border border-gray-200 p-12 sm:p-16 text-center space-y-3">
                        <div className="w-14 h-14 rounded-2xl bg-stone-100 text-stone-500 mx-auto flex items-center justify-center mb-2">
                            <ShoppingBasket size={28} />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900">
                            {currentVillage && currentVillage !== 'all'
                                ? `Belum ada sisa pangan aktif di Desa ${currentVillage}`
                                : currentKecamatan
                                    ? `Belum ada sisa pangan aktif di Kecamatan ${currentKecamatan}`
                                : 'Tidak ada pangan yang sesuai pencarian'}
                        </h3>
                        <p className="text-xs sm:text-sm text-gray-600 max-w-md mx-auto leading-relaxed">
                            {hasActiveFilters
                                ? 'Coba sesuaikan atau reset filter pencarian Anda.'
                                : 'Pangan di Replate biasanya terserap cepat dalam beberapa jam. Titipkan makanan berlebih dari dapur atau warungmu agar tidak terbuang!'}
                        </p>
                        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-3">
                            {isLoggedIn && auth?.user?.role !== 'admin' && (
                                <Link
                                    href="/products/create"
                                    className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-bold rounded-xl transition shadow-xs"
                                >
                                    + Pasang Pangan di Desaku
                                </Link>
                            )}
                            {currentVillage && currentVillage !== 'all' && (
                                <button
                                    onClick={() => handleFilter('desa', 'all')}
                                    className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs sm:text-sm font-bold rounded-xl transition"
                                >
                                    Lihat Seluruh Desa
                                </button>
                            )}
                            {hasActiveFilters && (
                                <button
                                    onClick={clearFilters}
                                    className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs sm:text-sm font-bold rounded-xl transition"
                                >
                                    Reset Filter
                                </button>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    );
}