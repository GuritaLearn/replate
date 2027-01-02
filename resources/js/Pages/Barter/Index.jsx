import AppLayout from '@/Layouts/AppLayout';
import ConfirmModal from '@/Components/ConfirmModal';
import { Head, router, Link } from '@inertiajs/react';
import { useState, useMemo } from 'react';
import {
    ArrowDownLeft,
    ArrowUpRight,
    Check,
    X,
    Package,
    Search,
} from 'lucide-react';

const statusConfig = {
    pending: { label: 'Menunggu', color: 'bg-amber-50 text-amber-700 border-amber-200', dot: 'bg-amber-400' },
    accepted: { label: 'Disetujui', color: 'bg-green-50 text-green-700 border-green-200', dot: 'bg-green-400' },
    rejected: { label: 'Ditolak', color: 'bg-red-50 text-red-700 border-red-200', dot: 'bg-red-400' },
    cancelled: { label: 'Dibatalkan', color: 'bg-gray-50 text-gray-600 border-gray-200', dot: 'bg-gray-400' },
};

function timeAgo(dateString) {
    const seconds = Math.floor((new Date() - new Date(dateString)) / 1000);
    if (seconds < 60) return 'Baru saja';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m lalu`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}j lalu`;
    return `${Math.floor(seconds / 86400)}h lalu`;
}

function IncomingCard({ offer, onAccept, onReject }) {
    const status = statusConfig[offer.status];
    return (
        <div className="bg-white rounded-xl border border-gray-100 p-4">
            <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 font-semibold text-sm flex-shrink-0">
                        {offer.offerer?.name?.charAt(0) || '?'}
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-900">{offer.offerer?.name}</p>
                        <p className="text-xs text-gray-600">{timeAgo(offer.created_at)}</p>
                    </div>
                </div>
                <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border ${status.color}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
                    {status.label}
                </span>
            </div>

            <div className="p-3 bg-purple-50/50 rounded-lg mb-3">
                <p className="text-xs text-purple-500 font-medium mb-0.5">Untuk produk Anda:</p>
                <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-gray-900">{offer.product?.title}</p>
                    <span className="text-xs font-semibold text-purple-800 bg-purple-100 px-2.5 py-0.5 rounded-lg border border-purple-200">
                        Minta: {offer.quantity || 1} {offer.product?.unit || 'satuan'}
                    </span>
                </div>
            </div>

            <div className="p-3 bg-gray-50 rounded-lg mb-3">
                <p className="text-xs text-gray-500 font-medium mb-0.5">Tawaran barter:</p>
                <p className="text-sm text-gray-800">{offer.offer_description}</p>
            </div>
            {offer.offer_photo && (
                <img
                    src={`/storage/${offer.offer_photo}`}
                    alt="Foto tawaran"
                    onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = '/image/image default.jpg';
                    }}
                    className="w-full h-40 object-cover rounded-xl mb-3 border border-gray-200"
                />
            )}
            {offer.status === 'pending' && (
                <div className="flex gap-2">
                    <button type="button" onClick={() => onAccept(offer)} className="min-h-[44px] flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-emerald-700 text-white text-sm font-semibold rounded-xl hover:bg-emerald-800 transition cursor-pointer">
                        <Check size={16} aria-hidden="true" /> Setujui ({offer.quantity || 1} {offer.product?.unit || 'satuan'})
                    </button>
                    <button type="button" onClick={() => onReject(offer)} className="min-h-[44px] flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-red-50 text-red-800 border border-red-200 text-sm font-semibold rounded-xl hover:bg-red-100 transition cursor-pointer">
                        <X size={16} aria-hidden="true" /> Tolak
                    </button>
                </div>
            )}
        </div>
    );
}

function OutgoingCard({ offer }) {
    const status = statusConfig[offer.status];
    return (
        <div className={`bg-white rounded-xl border p-4 ${offer.status === 'rejected' ? 'bg-gray-50/50 border-gray-200' : 'border-gray-200'}`}>
            <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full flex-shrink-0 ${status.dot}`} />
                    <p className="text-xs text-gray-500">{timeAgo(offer.created_at)}</p>
                </div>
                <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${status.color}`}>{status.label}</span>
            </div>
            <div className="flex items-center justify-between p-2.5 bg-gray-50 rounded-lg mb-3">
                <div className="flex items-center gap-2 min-w-0">
                    <Package size={14} className="text-gray-400 flex-shrink-0" />
                    <p className="text-xs text-gray-600 truncate">Untuk: <Link href={`/products/${offer.product?.id}`} className="font-semibold text-gray-900 hover:text-green-600">{offer.product?.title}</Link> <span className="text-gray-500">milik {offer.product?.user?.name}</span></p>
                </div>
                <span className="text-xs font-semibold text-purple-800 bg-purple-100 px-2.5 py-0.5 rounded-lg border border-purple-200 flex-shrink-0 ml-2">
                    {offer.quantity || 1} {offer.product?.unit || 'satuan'}
                </span>
            </div>
            <div className="p-3 bg-purple-50 border border-purple-100 rounded-lg">
                <p className="text-xs text-purple-700 mb-1 font-semibold">Tawaran Anda:</p>
                <p className="text-sm text-purple-900">{offer.offer_description}</p>
            </div>
            {offer.offer_photo && (
                <img
                    src={`/storage/${offer.offer_photo}`}
                    alt="Foto tawaran"
                    onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = '/image/image default.jpg';
                    }}
                    className="w-full h-32 object-cover rounded-xl mt-3 border border-gray-200"
                />
            )}
        </div>
    );
}

export default function Index({ incoming = [], outgoing = [] }) {
    const [tab, setTab] = useState('incoming');
    const [statusFilter, setStatusFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [confirmModal, setConfirmModal] = useState({
        show: false,
        title: '',
        message: '',
        confirmText: 'Ya, Lanjutkan',
        variant: 'primary',
        onConfirm: () => {},
    });

    const pendingCount = incoming.filter(o => o.status === 'pending').length;

    const filteredIncoming = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return incoming.filter((o) => {
            if (statusFilter !== 'all' && o.status !== statusFilter) return false;
            if (!q) return true;
            const hay = [o.product?.title || '', o.offerer?.name || '', o.offer_description || ''].join(' ').toLowerCase();
            return hay.includes(q);
        });
    }, [incoming, statusFilter, searchQuery]);

    const filteredOutgoing = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return outgoing.filter((o) => {
            if (statusFilter !== 'all' && o.status !== statusFilter) return false;
            if (!q) return true;
            const hay = [o.product?.title || '', o.product?.user?.name || '', o.offer_description || ''].join(' ').toLowerCase();
            return hay.includes(q);
        });
    }, [outgoing, statusFilter, searchQuery]);

    function handleAccept(offer) {
        setConfirmModal({
            show: true,
            title: 'Setujui Tawaran Barter',
            message: `Setujui tawaran barter dari ${offer.offerer?.name}? Transaksi barter akan dibuat.`,
            confirmText: 'Setujui Barter',
            variant: 'success',
            onConfirm: () => router.patch(`/barter/${offer.id}/accept`),
        });
    }

    function handleReject(offer) {
        setConfirmModal({
            show: true,
            title: 'Tolak Tawaran Barter',
            message: `Tolak tawaran barter dari ${offer.offerer?.name}?`,
            confirmText: 'Tolak Tawaran',
            variant: 'danger',
            onConfirm: () => router.patch(`/barter/${offer.id}/reject`),
        });
    }

    return (
        <AppLayout>
            <Head title="Tawaran Barter" />

            <ConfirmModal
                show={confirmModal.show}
                title={confirmModal.title}
                message={confirmModal.message}
                confirmText={confirmModal.confirmText}
                variant={confirmModal.variant}
                onConfirm={confirmModal.onConfirm}
                onClose={() => setConfirmModal((prev) => ({ ...prev, show: false }))}
            />

            <div className="max-w-3xl mx-auto">
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-gray-900">Tawaran barter</h1>
                    <p className="text-sm text-gray-500 mt-0.5">{incoming.length} masuk · {outgoing.length} terkirim</p>
                </div>

                <div className="flex gap-1 p-1 bg-gray-100 rounded-xl mb-4">
                    <button type="button" onClick={() => setTab('incoming')} className={`min-h-[44px] flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-semibold rounded-lg transition cursor-pointer ${tab === 'incoming' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}>
                        <ArrowDownLeft size={16} aria-hidden="true" /> Masuk
                        {pendingCount > 0 && <span className="w-5 h-5 bg-red-700 text-white text-[10px] font-bold rounded-full flex items-center justify-center">{pendingCount}</span>}
                    </button>
                    <button type="button" onClick={() => setTab('outgoing')} className={`min-h-[44px] flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-semibold rounded-lg transition cursor-pointer ${tab === 'outgoing' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}>
                        <ArrowUpRight size={16} aria-hidden="true" /> Terkirim
                    </button>
                </div>

                {/* Search & Status Filter */}
                {(incoming.length > 0 || outgoing.length > 0) && (
                    <div className="bg-white rounded-2xl border border-gray-200 p-4 mb-5 space-y-3">
                        <div className="relative">
                            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" aria-hidden="true" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Cari produk, pengirim, atau isi tawaran barter..."
                                aria-label="Cari tawaran barter"
                                className="w-full min-h-[42px] pl-9 pr-9 py-2 text-xs sm:text-sm border border-gray-200 rounded-xl text-gray-900 placeholder-gray-500 focus:outline-none focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700"
                            />
                            {searchQuery && (
                                <button
                                    type="button"
                                    onClick={() => setSearchQuery('')}
                                    aria-label="Hapus pencarian"
                                    className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[32px] min-h-[32px] flex items-center justify-center text-gray-600 hover:text-gray-900 cursor-pointer"
                                >
                                    <X size={14} aria-hidden="true" />
                                </button>
                            )}
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                            {[
                                { id: 'all', label: 'Semua Status' },
                                { id: 'pending', label: 'Menunggu' },
                                { id: 'accepted', label: 'Disetujui' },
                                { id: 'rejected', label: 'Ditolak' },
                                { id: 'cancelled', label: 'Dibatalkan' },
                            ].map((st) => (
                                <button
                                    key={st.id}
                                    type="button"
                                    onClick={() => setStatusFilter(st.id)}
                                    className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                                        statusFilter === st.id
                                            ? 'bg-emerald-700 text-white border-emerald-700'
                                            : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                                    }`}
                                >
                                    {st.label}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {tab === 'incoming' && (
                    filteredIncoming.length > 0 ? (
                        <div className="space-y-4">{filteredIncoming.map(o => <IncomingCard key={o.id} offer={o} onAccept={handleAccept} onReject={handleReject} />)}</div>
                    ) : (
                        <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
                            <ArrowDownLeft size={40} className="mx-auto text-gray-400 mb-3" aria-hidden="true" />
                            <p className="text-gray-700 font-semibold mb-1">
                                {incoming.length > 0 ? 'Tidak ada tawaran masuk yang sesuai filter' : 'Belum ada tawaran masuk'}
                            </p>
                            <p className="text-sm text-gray-600">Tawaran barter untuk produk Anda akan muncul di sini</p>
                        </div>
                    )
                )}

                {tab === 'outgoing' && (
                    filteredOutgoing.length > 0 ? (
                        <div className="space-y-4">{filteredOutgoing.map(o => <OutgoingCard key={o.id} offer={o} />)}</div>
                    ) : (
                        <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
                            <ArrowUpRight size={40} className="mx-auto text-gray-400 mb-3" aria-hidden="true" />
                            <p className="text-gray-700 font-semibold mb-1">
                                {outgoing.length > 0 ? 'Tidak ada tawaran terkirim yang sesuai filter' : 'Belum ada tawaran terkirim'}
                            </p>
                            <p className="text-sm text-gray-600 mb-4">Temukan produk yang menerima barter di marketplace</p>
                            <Link href="/marketplace" className="text-sm font-semibold text-emerald-800 hover:underline">Buka marketplace</Link>
                        </div>
                    )
                )}
            </div>
        </AppLayout>
    );
}