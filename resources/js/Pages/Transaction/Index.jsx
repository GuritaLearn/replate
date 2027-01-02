import AppLayout from '@/Layouts/AppLayout';
import ProductImage from '@/Components/ui/ProductImage';
import { Head, Link, router } from '@inertiajs/react';
import { useState, useMemo } from 'react';
import {
    Receipt,
    ShoppingBasket,
    ArrowLeftRight,
    Heart,
    Handshake,
    Clock,
    Scale,
    Calendar,
    ChevronRight,
    CheckCircle2,
    Coins,
    Search,
    X,
} from 'lucide-react';

const statusConfig = {
    pending: { label: 'Menunggu', color: 'bg-amber-50 text-amber-700 border-amber-200', dot: 'bg-amber-400' },
    confirmed: { label: 'Dikonfirmasi', color: 'bg-blue-50 text-blue-700 border-blue-200', dot: 'bg-blue-400' },
    completed: { label: 'Selesai', color: 'bg-green-50 text-green-700 border-green-200', dot: 'bg-green-500' },
    cancelled: { label: 'Dibatalkan', color: 'bg-gray-50 text-gray-500 border-gray-200', dot: 'bg-gray-300' },
    dispute_spoiled: { label: 'Dispute / Basi', color: 'bg-orange-50 text-orange-700 border-orange-200', dot: 'bg-orange-500' },
};

const typeConfig = {
    sale: { label: 'Jual Beli', icon: ShoppingBasket, color: 'bg-green-50 text-green-700 border-green-200' },
    barter: { label: 'Barter', icon: ArrowLeftRight, color: 'bg-purple-50 text-purple-700 border-purple-200' },
    donation: { label: 'Donasi', icon: Heart, color: 'bg-sky-50 text-sky-700 border-sky-200' },
    partner_transfer: { label: 'Mitra', icon: Handshake, color: 'bg-amber-50 text-amber-700 border-amber-200' },
};

const periodLabels = {
    all: 'Semua Waktu',
    week: 'Minggu Ini (Per Minggu)',
    month: 'Bulan Ini (Per Bulan)',
    year: 'Tahun Ini (Per Tahun)',
};

function timeAgo(dateString) {
    const seconds = Math.floor((new Date() - new Date(dateString)) / 1000);
    if (seconds < 60) return 'Baru saja';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m lalu`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}j lalu`;
    return `${Math.floor(seconds / 86400)}h lalu`;
}

function TransactionCard({ transaction }) {
    const status = statusConfig[transaction.status] || statusConfig.pending;
    const type = typeConfig[transaction.type] || typeConfig.sale;
    const TypeIcon = type.icon;
    const product = transaction.product;
    const isDone = ['completed', 'cancelled'].includes(transaction.status);

    return (
        <Link
            href={`/transactions/${transaction.id}`}
            className={`block bg-white rounded-xl border border-gray-200 p-4 hover:border-green-300 hover:shadow-xs transition duration-150 ${isDone ? 'opacity-85' : ''}`}
        >
            <div className="flex items-center gap-4">
                {/* Thumbnail */}
                <div className="w-14 h-14 rounded-lg bg-gray-100 border border-gray-100 overflow-hidden shrink-0">
                    <ProductImage
                        src={product?.photo}
                        alt={product?.title || 'Foto Produk'}
                        aspect="aspect-square"
                    />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                        <p className="text-sm font-semibold text-gray-900 truncate">
                            {product?.title || 'Produk Transaksi'}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium border ${type.color}`}>
                            <TypeIcon size={11} />
                            {type.label}
                        </span>

                        {product && (
                            <span className="text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded text-[11px] font-medium">
                                {transaction.quantity || 1} {product.unit || 'satuan'}
                            </span>
                        )}

                        {product?.weight_grams && (
                            <span className="flex items-center gap-1 text-[11px] text-gray-500">
                                <Scale size={11} />
                                {(product.weight_grams / 1000).toFixed(1)}kg
                            </span>
                        )}

                        {transaction.status === 'confirmed' && transaction.dropped_off_at && (
                            <span className="text-blue-800 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded text-[11px] font-medium">
                                Di Drop Point
                            </span>
                        )}

                        <span className="flex items-center gap-1 text-[11px] text-gray-600">
                            <Clock size={11} aria-hidden="true" />
                            {timeAgo(transaction.created_at)}
                        </span>
                    </div>
                </div>

                {/* Price & Status */}
                <div className="flex flex-col items-end gap-1.5 shrink-0 ml-2">
                    {transaction.price ? (
                        <div className="text-right">
                            <p className="text-sm font-bold text-gray-900">
                                Rp {Number(transaction.price).toLocaleString('id-ID')}
                            </p>
                            {(transaction.quantity || 1) > 1 && (
                                <p className="text-[10px] text-gray-600">
                                    {transaction.quantity} {product?.unit || 'satuan'} · Rp {Number(product?.discounted_price ?? product?.price ?? Math.round(transaction.price / (transaction.quantity || 1))).toLocaleString('id-ID')}/{product?.unit || 'satuan'}
                                </p>
                            )}
                        </div>
                    ) : transaction.barter_notes ? (
                        <p className="text-xs font-semibold text-purple-800">Barter Barang</p>
                    ) : (
                        <p className="text-xs font-semibold text-sky-800">Donasi Gratis</p>
                    )}

                    <span className={`inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${status.color}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
                        {status.label}
                    </span>
                </div>

                <div className="text-gray-500 hidden sm:block">
                    <ChevronRight size={16} aria-hidden="true" />
                </div>
            </div>
        </Link>
    );
}

export default function Index({ transactions = [], currentPeriod = 'all', periodCounts = {} }) {
    const [statusFilter, setStatusFilter] = useState('all');
    const [typeFilter, setTypeFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');

    const handlePeriodChange = (period) => {
        router.get('/transactions', { period }, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const filtered = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return transactions.filter((t) => {
            if (statusFilter !== 'all' && t.status !== statusFilter) return false;
            if (typeFilter !== 'all' && t.type !== typeFilter) return false;
            if (!q) return true;
            const title = (t.product?.title || '').toLowerCase();
            const typeLabel = (typeConfig[t.type]?.label || '').toLowerCase();
            return title.includes(q) || typeLabel.includes(q);
        });
    }, [transactions, statusFilter, typeFilter, searchQuery]);

    const counts = {
        all: transactions.length,
        pending: transactions.filter((t) => t.status === 'pending').length,
        confirmed: transactions.filter((t) => t.status === 'confirmed').length,
        completed: transactions.filter((t) => t.status === 'completed').length,
        cancelled: transactions.filter((t) => t.status === 'cancelled').length,
    };

    const totalSpent = transactions
        .filter((t) => t.status === 'completed' && t.price)
        .reduce((sum, t) => sum + Number(t.price || 0), 0);

    const completedCount = transactions.filter((t) => t.status === 'completed').length;

    return (
        <AppLayout>
            <Head title="Riwayat Transaksi" />

            <div className="max-w-4xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Riwayat Transaksi</h1>
                        <p className="text-sm text-gray-500 mt-0.5">
                            Lihat semua aktivitas transaksi jual beli, barter, dan donasi pangan Anda.
                        </p>
                    </div>

                    <div className="flex items-center gap-2 text-xs font-semibold px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg border border-gray-200 self-start sm:self-auto">
                        <Calendar size={14} className="text-gray-500" />
                        <span>Periode: {periodLabels[currentPeriod] || 'Semua Waktu'}</span>
                    </div>
                </div>

                {/* Period Filter Tabs (Semuanya, Per Minggu, Per Bulan, Per Tahun) */}
                <div className="bg-white p-3.5 rounded-xl border border-gray-200">
                    <p className="text-xs font-semibold text-gray-500 mb-2.5 flex items-center gap-1.5">
                        <Calendar size={14} className="text-green-600" />
                        Pilih Rentang Waktu:
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {[
                            { key: 'all', label: 'Semuanya', sub: 'Semua Riwayat' },
                            { key: 'week', label: 'Per Minggu', sub: 'Minggu Ini' },
                            { key: 'month', label: 'Per Bulan', sub: 'Bulan Ini' },
                            { key: 'year', label: 'Per Tahun', sub: 'Tahun Ini' },
                        ].map((tab) => {
                            const isActive = currentPeriod === tab.key;
                            const count = periodCounts[tab.key] ?? 0;
                            return (
                                <button
                                    key={tab.key}
                                    type="button"
                                    onClick={() => handlePeriodChange(tab.key)}
                                    className={`min-h-[56px] flex flex-col items-start p-3 rounded-lg border text-left transition duration-150 cursor-pointer ${
                                        isActive
                                            ? 'bg-emerald-50 border-emerald-700 text-emerald-950'
                                            : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-gray-300'
                                    }`}
                                >
                                    <div className="flex items-center justify-between w-full">
                                        <span className="text-xs font-bold">{tab.label}</span>
                                        <span className={`text-[11px] px-1.5 py-0.5 rounded-full font-bold ${
                                            isActive ? 'bg-emerald-700 text-white' : 'bg-gray-100 text-gray-700'
                                        }`}>
                                            {count}
                                        </span>
                                    </div>
                                    <span className={`text-[11px] mt-0.5 ${isActive ? 'text-emerald-800 font-semibold' : 'text-gray-600'}`}>
                                        {tab.sub}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Period Summary Stats */}
                <div className="grid grid-cols-3 gap-3">
                    <div className="bg-white p-3.5 rounded-xl border border-gray-200">
                        <div className="flex items-center justify-between text-gray-600 mb-1">
                            <span className="text-xs font-medium">Transaksi</span>
                            <Receipt size={15} className="text-blue-700" aria-hidden="true" />
                        </div>
                        <p className="text-lg font-bold text-gray-900">{transactions.length}</p>
                        <p className="text-[11px] text-gray-600 mt-0.5">{periodLabels[currentPeriod]}</p>
                    </div>

                    <div className="bg-white p-3.5 rounded-xl border border-gray-200">
                        <div className="flex items-center justify-between text-gray-600 mb-1">
                            <span className="text-xs font-medium">Selesai Berhasil</span>
                            <CheckCircle2 size={15} className="text-emerald-700" aria-hidden="true" />
                        </div>
                        <p className="text-lg font-bold text-emerald-800">{completedCount}</p>
                        <p className="text-[11px] text-gray-600 mt-0.5">Tersalurkan</p>
                    </div>

                    <div className="bg-white p-3.5 rounded-xl border border-gray-200">
                        <div className="flex items-center justify-between text-gray-600 mb-1">
                            <span className="text-xs font-medium">Nilai Transaksi</span>
                            <Coins size={15} className="text-emerald-700" aria-hidden="true" />
                        </div>
                        <p className="text-lg font-bold text-gray-900 truncate">
                            Rp {totalSpent.toLocaleString('id-ID')}
                        </p>
                        <p className="text-[11px] text-gray-600 mt-0.5">Jual beli selesai</p>
                    </div>
                </div>

                {/* Search & Type + Status Filter */}
                <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-3">
                    <div className="relative">
                        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" aria-hidden="true" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Cari nama produk transaksi..."
                            aria-label="Cari transaksi"
                            className="w-full min-h-[44px] pl-10 pr-10 py-2 text-xs sm:text-sm border border-gray-200 rounded-xl text-gray-900 placeholder-gray-500 focus:outline-none focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700"
                        />
                        {searchQuery && (
                            <button
                                type="button"
                                onClick={() => setSearchQuery('')}
                                aria-label="Hapus pencarian"
                                className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] flex items-center justify-center text-gray-600 hover:text-gray-900 cursor-pointer"
                            >
                                <X size={14} aria-hidden="true" />
                            </button>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-bold text-gray-600 mr-1">Jalur:</span>
                        {[
                            { key: 'all', label: 'Semua' },
                            { key: 'sale', label: 'Jual Beli' },
                            { key: 'barter', label: 'Barter' },
                            { key: 'donation', label: 'Donasi' },
                            { key: 'partner_transfer', label: 'Mitra' },
                        ].map((t) => (
                            <button
                                key={t.key}
                                type="button"
                                onClick={() => setTypeFilter(t.key)}
                                className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                                    typeFilter === t.key
                                        ? 'bg-emerald-700 text-white border-emerald-700'
                                        : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                                }`}
                            >
                                {t.label}
                            </button>
                        ))}
                    </div>

                    {/* Status Filter Tabs */}
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                        {[
                            { key: 'all', label: 'Semua Status' },
                            { key: 'pending', label: 'Menunggu' },
                            { key: 'confirmed', label: 'Dikonfirmasi' },
                            { key: 'completed', label: 'Selesai' },
                            { key: 'cancelled', label: 'Dibatalkan' },
                        ].map((tab) => {
                            const isActive = statusFilter === tab.key;
                            const count = counts[tab.key] ?? 0;
                            return (
                                <button
                                    key={tab.key}
                                    type="button"
                                    onClick={() => setStatusFilter(tab.key)}
                                    className={`min-h-[38px] text-xs font-semibold px-3.5 py-1.5 rounded-lg border transition whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                                        isActive
                                            ? 'bg-gray-900 text-white border-gray-900'
                                            : 'bg-white text-gray-700 border-gray-200 hover:border-gray-300'
                                    }`}
                                >
                                    {tab.label}
                                    {count > 0 && (
                                        <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                                            isActive ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-700'
                                        }`}>
                                            {count}
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Transactions list */}
                {filtered.length > 0 ? (
                    <div className="space-y-2.5">
                        {filtered.map((t) => (
                            <TransactionCard key={t.id} transaction={t} />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-16 bg-white rounded-xl border border-gray-200 px-4">
                        <Receipt size={40} className="mx-auto text-gray-400 mb-3" aria-hidden="true" />
                        <p className="font-semibold text-gray-800 mb-1">
                            {transactions.length > 0
                                ? 'Tidak ada transaksi yang cocok dengan filter ini'
                                : `Belum ada transaksi untuk ${periodLabels[currentPeriod].toLowerCase()}`}
                        </p>
                        <p className="text-xs text-gray-600 max-w-sm mx-auto mb-4">
                            Ganti filter status, jalur, atau periode untuk melihat riwayat transaksi lainnya.
                        </p>
                        <div className="flex flex-wrap items-center justify-center gap-2">
                            {(statusFilter !== 'all' || typeFilter !== 'all' || searchQuery) && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setStatusFilter('all');
                                        setTypeFilter('all');
                                        setSearchQuery('');
                                    }}
                                    className="min-h-[40px] px-4 py-2 bg-emerald-700 text-white text-xs font-semibold rounded-lg hover:bg-emerald-800 transition cursor-pointer"
                                >
                                    Reset Filter
                                </button>
                            )}
                            {currentPeriod !== 'all' && (
                                <button
                                    type="button"
                                    onClick={() => handlePeriodChange('all')}
                                    className="min-h-[40px] px-4 py-2 bg-emerald-700 text-white text-xs font-semibold rounded-lg hover:bg-emerald-800 transition cursor-pointer"
                                >
                                    Lihat Semua Riwayat
                                </button>
                            )}
                            <Link
                                href="/marketplace"
                                className="min-h-[40px] inline-flex items-center px-4 py-2 bg-gray-100 text-gray-800 text-xs font-semibold rounded-lg hover:bg-gray-200 transition"
                            >
                                Belanja Pangan
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}