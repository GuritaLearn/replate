import { useState, useMemo } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import ProductImage from '@/Components/ui/ProductImage';
import { Head, Link } from '@inertiajs/react';
import {
    History as HistoryIcon,
    Search,
    Package,
    Leaf,
    MapPin,
    User,
    Calendar,
    ArrowLeft,
    CheckCircle2,
    X,
} from 'lucide-react';

export default function History({ history = [], totalWeight = 0 }) {
    const [search, setSearch] = useState('');
    const [sortBy, setSortBy] = useState('newest'); // 'newest' | 'weight_desc'

    const filteredHistory = useMemo(() => {
        const query = search.trim().toLowerCase();
        const list = history.filter((item) => {
            if (!query) return true;
            const title = item.product?.title?.toLowerCase() || '';
            const sellerName = item.product?.user?.name?.toLowerCase() || '';
            const desa = item.product?.desa?.toLowerCase() || '';
            const kecamatan = item.product?.kecamatan?.toLowerCase() || '';
            return title.includes(query) || sellerName.includes(query) || desa.includes(query) || kecamatan.includes(query);
        });
        return [...list].sort((a, b) => {
            if (sortBy === 'weight_desc') {
                return (Number(b.product?.weight_grams) || 0) - (Number(a.product?.weight_grams) || 0);
            }
            return new Date(b.updated_at || 0).getTime() - new Date(a.updated_at || 0).getTime();
        });
    }, [history, search, sortBy]);

    return (
        <AppLayout>
            <Head title="Riwayat Penerimaan - Partner" />
            <div className="max-w-5xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <Link
                                href="/partner/dashboard"
                                className="inline-flex items-center gap-1 text-xs font-medium text-gray-500 hover:text-gray-700"
                            >
                                <ArrowLeft size={14} />
                                <span>Kembali ke Tugas</span>
                            </Link>
                        </div>
                        <h1 className="text-2xl font-bold text-gray-900">Riwayat Penerimaan Mitra</h1>
                        <p className="text-sm text-gray-500 mt-0.5">
                            Semua log alih fungsi makanan yang telah berhasil diambil dan diproses.
                        </p>
                    </div>

                    <div className="bg-green-50 border border-green-200 rounded-2xl px-5 py-3 flex items-center gap-3 self-start sm:self-auto">
                        <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center text-green-700">
                            <Leaf size={20} />
                        </div>
                        <div>
                            <p className="text-xs text-green-700 font-medium">Total Terproses</p>
                            <p className="text-xl font-bold text-green-800">
                                {(totalWeight / 1000).toFixed(1)} <span className="text-xs font-normal">kg</span>
                            </p>
                        </div>
                    </div>
                </div>

                {/* Search & Sort Bar */}
                <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-2xs flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" size={18} aria-hidden="true" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari berdasarkan nama produk, penjual, atau desa/kecamatan..."
                            aria-label="Cari riwayat penerimaan"
                            className="w-full min-h-[44px] pl-10 pr-10 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder-gray-500 focus:outline-none focus:border-emerald-700 focus:bg-white transition"
                        />
                        {search && (
                            <button
                                type="button"
                                onClick={() => setSearch('')}
                                aria-label="Hapus pencarian"
                                className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] flex items-center justify-center text-gray-600 hover:text-gray-900 cursor-pointer"
                            >
                                <X size={15} aria-hidden="true" />
                            </button>
                        )}
                    </div>
                    <div className="flex items-center gap-1.5">
                        {[
                            { id: 'newest', label: 'Terbaru' },
                            { id: 'weight_desc', label: 'Terberat' },
                        ].map((opt) => (
                            <button
                                key={opt.id}
                                type="button"
                                onClick={() => setSortBy(opt.id)}
                                className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                                    sortBy === opt.id
                                        ? 'bg-emerald-700 text-white border-emerald-700'
                                        : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                                }`}
                            >
                                {opt.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* History List */}
                <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                            <HistoryIcon className="text-gray-500" size={20} />
                            <h2 className="text-base font-bold text-gray-900">Daftar Transaksi Selesai</h2>
                        </div>
                        <span className="text-xs font-medium text-gray-500">
                            {filteredHistory.length} dari {history.length} transaksi
                        </span>
                    </div>

                    {filteredHistory.length > 0 ? (
                        <div className="space-y-4">
                            {filteredHistory.map((t) => {
                                const product = t.product;
                                const seller = product?.user;
                                const dateFormatted = new Date(t.updated_at).toLocaleDateString('id-ID', {
                                    day: 'numeric',
                                    month: 'long',
                                    year: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                });

                                return (
                                    <div
                                        key={t.id}
                                        className="border border-gray-200 rounded-2xl p-5 hover:border-gray-300 transition bg-white"
                                    >
                                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                                            {/* Photo & Info */}
                                            <div className="flex items-start gap-4 flex-1">
                                                <ProductImage
                                                    src={product?.photo}
                                                    alt={product?.title || 'Foto Produk'}
                                                    containerClassName="w-16 h-16 rounded-xl overflow-hidden border border-gray-200 flex-shrink-0 bg-gray-100"
                                                    aspect="aspect-square"
                                                />

                                                <div className="space-y-1">
                                                    <div className="flex items-center gap-2 flex-wrap">
                                                        <span className="text-[11px] font-bold px-2 py-0.5 bg-green-100 text-green-700 rounded-md">
                                                            Selesai Diambil
                                                        </span>
                                                        <span className="text-[11px] px-2 py-0.5 bg-gray-100 text-gray-600 rounded-md font-medium">
                                                            {product?.quantity} {product?.unit} {product?.weight_grams ? `(${product.weight_grams}g)` : ''}
                                                        </span>
                                                    </div>
                                                    <h3 className="font-bold text-gray-900 text-base">
                                                        {product?.title || 'Produk'}
                                                    </h3>
                                                    <div className="flex items-center gap-4 text-xs text-gray-600 pt-1 flex-wrap">
                                                        <span className="inline-flex items-center gap-1">
                                                            <User size={13} className="text-gray-500" aria-hidden="true" />
                                                            Penjual: <strong>{seller?.name || 'Warga'}</strong>
                                                        </span>
                                                        <span className="inline-flex items-center gap-1">
                                                            <MapPin size={13} className="text-gray-500" aria-hidden="true" />
                                                            {product?.desa}, {product?.kecamatan}
                                                        </span>
                                                        <span className="inline-flex items-center gap-1">
                                                            <Calendar size={13} className="text-gray-500" aria-hidden="true" />
                                                            {dateFormatted}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Status Stamp */}
                                            <div className="flex md:flex-col items-end justify-between flex-shrink-0">
                                                <div className="flex items-center gap-1 text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200 text-xs font-bold">
                                                    <CheckCircle2 size={16} aria-hidden="true" />
                                                    <span>Terverifikasi</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="text-center py-12 px-4 border-2 border-dashed border-gray-200 rounded-xl">
                            <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 mx-auto mb-3">
                                <Package size={24} aria-hidden="true" />
                            </div>
                            <h3 className="text-sm font-semibold text-gray-800">
                                {search ? 'Tidak ada hasil yang cocok' : 'Belum ada riwayat penerimaan'}
                            </h3>
                            <p className="text-xs text-gray-600 mt-1">
                                {search ? 'Coba gunakan kata kunci pencarian yang lain.' : 'Produk yang berhasil dikonfirmasi akan muncul di halaman ini.'}
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
