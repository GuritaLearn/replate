import { useState, useMemo, useEffect } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import ConfirmModal from '@/Components/ConfirmModal';
import ProductImage from '@/Components/ui/ProductImage';
import { Head, Link, router } from '@inertiajs/react';
import {
    Package,
    Leaf,
    Check,
    MapPin,
    Phone,
    User,
    Truck,
    ArrowRight,
    MessageCircle,
    Info,
    CheckCircle2,
    Navigation,
    Search,
    X,
    XCircle,
} from 'lucide-react';

const REJECT_REASON_TEMPLATES = [
    'Kuota atau kapasitas tampung hari ini sudah penuh.',
    'Lokasi penjemputan terlalu jauh dari rute harian kami.',
    'Jenis pangan tidak sesuai dengan kebutuhan pengolahan kami.',
    'Armada atau petugas penjemput sedang tidak tersedia.',
];

function PartnerRejectModal({ target, onClose }) {
    const [reason, setReason] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (!target) return undefined;
        setReason('');
        const onKeyDown = (e) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [target, onClose]);

    if (!target) return null;

    const cleanLength = reason.trim().length;

    function handleTemplate(template) {
        setReason((prev) => (prev.trim() ? `${prev.trim()} ${template}` : template));
    }

    function handleSubmit(e) {
        e.preventDefault();
        if (cleanLength < 5 || submitting) return;
        setSubmitting(true);
        router.patch(
            `/partner/transactions/${target.id}/reject`,
            { reason: reason.trim() },
            {
                onFinish: () => {
                    setSubmitting(false);
                },
                onSuccess: () => {
                    onClose();
                },
            }
        );
    }

    return (
        <div
            className="fixed inset-0 z-[120] bg-black/50 flex items-center justify-center p-4"
            onClick={onClose}
        >
            <form
                onSubmit={handleSubmit}
                onClick={(e) => e.stopPropagation()}
                className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 space-y-4"
            >
                <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-red-50 border border-red-200 flex items-center justify-center flex-shrink-0">
                        <XCircle size={20} className="text-red-700" aria-hidden="true" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <h3 className="text-base font-extrabold text-gray-900">Tolak Penjemputan</h3>
                        <p className="text-xs text-gray-600 mt-0.5 truncate">
                            {target.title}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup modal penolakan"
                        className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100 cursor-pointer"
                    >
                        <X size={18} aria-hidden="true" />
                    </button>
                </div>

                <p className="text-xs text-gray-700 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5 leading-relaxed">
                    Setelah ditolak, kuota harian Anda akan dikembalikan dan sistem otomatis mengalihkan produk ini ke mitra lain yang masih memiliki kapasitas.
                </p>

                <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-gray-600 mb-2">
                        Alasan cepat (klik untuk menambahkan)
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                        {REJECT_REASON_TEMPLATES.map((tpl) => (
                            <button
                                key={tpl}
                                type="button"
                                onClick={() => handleTemplate(tpl)}
                                className="text-[11px] font-medium bg-gray-100 hover:bg-gray-200 text-gray-800 px-2.5 py-1.5 rounded-lg transition text-left cursor-pointer"
                            >
                                {tpl}
                            </button>
                        ))}
                    </div>
                </div>

                <div>
                    <label htmlFor="partner-reject-reason" className="block text-xs font-bold text-gray-800 mb-1.5">
                        Alasan Penolakan * <span className="font-normal text-gray-600">(minimal 5 karakter)</span>
                    </label>
                    <textarea
                        id="partner-reject-reason"
                        required
                        minLength={5}
                        maxLength={500}
                        rows={3}
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        placeholder="Jelaskan alasan Anda tidak dapat menjemput produk ini..."
                        className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm text-gray-900 placeholder-gray-500 focus:outline-none focus:border-red-700 focus:ring-1 focus:ring-red-700 resize-none"
                    />
                    {cleanLength > 0 && cleanLength < 5 && (
                        <p className="text-xs text-red-700 mt-1 font-medium">
                            Alasan minimal 5 karakter.
                        </p>
                    )}
                </div>

                <div className="flex gap-2.5 pt-1">
                    <button
                        type="submit"
                        disabled={cleanLength < 5 || submitting}
                        className="flex-1 min-h-[44px] py-2.5 px-4 bg-red-700 text-white text-sm font-bold rounded-xl hover:bg-red-800 disabled:opacity-50 disabled:cursor-not-allowed transition cursor-pointer"
                    >
                        {submitting ? 'Memproses...' : 'Tolak & Alihkan'}
                    </button>
                    <button
                        type="button"
                        onClick={onClose}
                        className="min-h-[44px] px-5 py-2.5 bg-gray-100 text-gray-800 text-sm font-bold rounded-xl hover:bg-gray-200 transition cursor-pointer"
                    >
                        Batal
                    </button>
                </div>
            </form>
        </div>
    );
}

export default function Dashboard({ pending = [], completed = [], totalWeight = 0 }) {
    const [searchTask, setSearchTask] = useState('');
    const [pickupFilter, setPickupFilter] = useState('all'); // 'all' | 'rumah' | 'drop_point' | 'diantar'
    const [rejectTarget, setRejectTarget] = useState(null);
    const [confirmModal, setConfirmModal] = useState({
        show: false,
        title: '',
        message: '',
        onConfirm: () => {},
    });

    const filteredPending = useMemo(() => {
        const q = searchTask.trim().toLowerCase();
        return pending.filter((t) => {
            const p = t.product;
            const addr = p?.pickup_address || p?.user?.address || '';
            const isDropPoint = p?.pickup_type === 'drop_point' || addr.includes('Pos Drop-Off');
            const isDiantar = p?.pickup_type === 'diantar';
            const mode = isDropPoint ? 'drop_point' : isDiantar ? 'diantar' : 'rumah';
            if (pickupFilter !== 'all' && mode !== pickupFilter) return false;
            if (!q) return true;
            const hay = [
                p?.title || '',
                p?.user?.name || '',
                p?.desa || '',
                p?.kecamatan || '',
                addr,
            ].join(' ').toLowerCase();
            return hay.includes(q);
        });
    }, [pending, searchTask, pickupFilter]);

    const pendingWeightKg = useMemo(
        () => (filteredPending.reduce((sum, t) => sum + (Number(t.product?.weight_grams) || 0), 0) / 1000).toFixed(1),
        [filteredPending]
    );

    function handleConfirm(id, title) {
        setConfirmModal({
            show: true,
            title: 'Konfirmasi Pengambilan Produk',
            message: `Konfirmasi bahwa produk "${title}" telah berhasil dijemput/diterima oleh mitra?`,
            onConfirm: () => router.patch(`/partner/transactions/${id}/confirm`),
        });
    }

    return (
        <AppLayout>
            <Head title="Tugas Penjemputan - Partner" />

            <ConfirmModal
                show={confirmModal.show}
                title={confirmModal.title}
                message={confirmModal.message}
                confirmText="Konfirmasi Diterima"
                variant="success"
                onConfirm={confirmModal.onConfirm}
                onClose={() => setConfirmModal((prev) => ({ ...prev, show: false }))}
            />
            <PartnerRejectModal
                target={rejectTarget}
                onClose={() => setRejectTarget(null)}
            />
            <div className="max-w-5xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Panel Tugas Penjemputan Mitra</h1>
                        <p className="text-sm text-gray-500 mt-0.5">
                            Kelola alih fungsi produk pangan dan konfirmasi penjemputan dari warga desa.
                        </p>
                    </div>
                    <Link
                        href="/partner/history"
                        className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 text-sm font-medium rounded-xl hover:bg-gray-50 transition shadow-sm"
                    >
                        <span>Lihat Riwayat Penerimaan</span>
                        <ArrowRight size={16} />
                    </Link>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600">
                                <Package size={20} />
                            </div>
                            <span className="text-sm font-medium text-gray-500">Menunggu Diambil</span>
                        </div>
                        <div className="flex items-baseline gap-2">
                            <span className="text-3xl font-bold text-gray-900">{pending.length}</span>
                            <span className="text-xs text-amber-600 font-medium bg-amber-50 px-2 py-0.5 rounded-full">
                                Tugas Aktif
                            </span>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center text-green-600">
                                <Leaf size={20} />
                            </div>
                            <span className="text-sm font-medium text-gray-500">Total Pangan Terselamatkan</span>
                        </div>
                        <div className="flex items-baseline gap-1">
                            <span className="text-3xl font-bold text-gray-900">{(totalWeight / 1000).toFixed(1)}</span>
                            <span className="text-sm text-gray-600 font-medium">kg</span>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-700">
                                <CheckCircle2 size={20} aria-hidden="true" />
                            </div>
                            <span className="text-sm font-medium text-gray-600">Penerimaan Selesai</span>
                        </div>
                        <div className="flex items-baseline gap-2">
                            <span className="text-3xl font-bold text-gray-900">{completed.length}</span>
                            <span className="text-xs text-gray-600 font-medium">transaksi</span>
                        </div>
                    </div>
                </div>

                {/* Pending Tasks Section */}
                <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                            <Truck className="text-amber-700" size={20} aria-hidden="true" />
                            <h2 className="text-base font-bold text-gray-900">Daftar Produk yang Perlu Diambil</h2>
                        </div>
                        <span className="text-xs font-semibold px-2.5 py-1 bg-amber-100 text-amber-900 rounded-full">
                            {filteredPending.length} tugas · {pendingWeightKg} kg
                        </span>
                    </div>

                    {pending.length > 0 && (
                        <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                            <div className="relative flex-1">
                                <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" aria-hidden="true" />
                                <input
                                    type="text"
                                    value={searchTask}
                                    onChange={(e) => setSearchTask(e.target.value)}
                                    placeholder="Cari produk, nama warga, atau desa..."
                                    aria-label="Cari tugas penjemputan"
                                    className="w-full min-h-[42px] pl-9 pr-9 py-2 text-xs sm:text-sm border border-gray-200 rounded-xl text-gray-900 placeholder-gray-500 focus:outline-none focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700"
                                />
                                {searchTask && (
                                    <button
                                        type="button"
                                        onClick={() => setSearchTask('')}
                                        aria-label="Hapus pencarian"
                                        className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[32px] min-h-[32px] flex items-center justify-center text-gray-600 hover:text-gray-900 cursor-pointer"
                                    >
                                        <X size={14} aria-hidden="true" />
                                    </button>
                                )}
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                                {[
                                    { id: 'all', label: 'Semua' },
                                    { id: 'rumah', label: 'Rumah Warga' },
                                    { id: 'drop_point', label: 'Pos Drop-Off' },
                                    { id: 'diantar', label: 'Diantar' },
                                ].map((f) => (
                                    <button
                                        key={f.id}
                                        type="button"
                                        onClick={() => setPickupFilter(f.id)}
                                        className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                                            pickupFilter === f.id
                                                ? 'bg-emerald-700 text-white border-emerald-700'
                                                : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                                        }`}
                                    >
                                        {f.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {filteredPending.length > 0 ? (
                        <div className="space-y-4">
                            {filteredPending.map((t) => {
                                const product = t.product;
                                const seller = product?.user;
                                const pickupAddress = product?.pickup_address || seller?.address || 'Alamat tidak disertakan';
                                const sellerPhone = seller?.phone ? seller.phone.replace(/[^0-9]/g, '') : null;
                                const waUrl = sellerPhone
                                    ? `https://wa.me/${sellerPhone.startsWith('0') ? '62' + sellerPhone.slice(1) : sellerPhone}?text=${encodeURIComponent(`Halo ${seller?.name || ''}, saya mitra pengolah Replate ingin konfirmasi penjemputan produk "${product?.title}".`)}`
                                    : null;

                                return (
                                    <div
                                        key={t.id}
                                        className="border border-amber-200 bg-amber-50/30 rounded-2xl p-5 hover:border-amber-300 transition"
                                    >
                                        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                                            {/* Product Info & Photo */}
                                            <div className="flex items-start gap-4 flex-1">
                                                <ProductImage
                                                    src={product?.photo}
                                                    alt={product?.title || 'Foto Produk'}
                                                    containerClassName="w-20 h-20 rounded-xl overflow-hidden border border-gray-200 flex-shrink-0 bg-gray-100"
                                                    aspect="aspect-square"
                                                />

                                                <div className="space-y-1.5 flex-1 min-w-0">
                                                    <div className="flex items-center gap-2 flex-wrap">
                                                        <span className="text-xs font-bold px-2 py-0.5 bg-amber-100 text-amber-800 rounded-md">
                                                            Alih Fungsi Mitra
                                                        </span>
                                                        <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded-md font-medium">
                                                            {product?.quantity} {product?.unit} {product?.weight_grams ? `(${product.weight_grams}g)` : ''}
                                                        </span>
                                                        <span className={`text-xs px-2 py-0.5 rounded-md font-semibold flex items-center gap-1 ${
                                                            product?.pickup_type === 'drop_point' || pickupAddress.includes('Pos Drop-Off')
                                                                ? 'bg-amber-100 text-amber-900 border border-amber-300'
                                                                : product?.pickup_type === 'diantar'
                                                                ? 'bg-blue-50 text-blue-700'
                                                                : 'bg-emerald-50 text-emerald-700'
                                                        }`}>
                                                            {product?.pickup_type === 'drop_point' || pickupAddress.includes('Pos Drop-Off')
                                                                ? 'Ambil di Pos Drop-Off BUMDes'
                                                                : product?.pickup_type === 'diantar'
                                                                ? 'Diantar Penjual'
                                                                : 'Diambil ke Rumah Warga'}
                                                        </span>
                                                    </div>

                                                    <h3 className="font-bold text-gray-900 text-lg leading-snug">
                                                        {product?.title}
                                                    </h3>

                                                    {product?.description && (
                                                        <p className="text-xs text-gray-600 line-clamp-2">
                                                            {product.description}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Action Buttons */}
                                            <div className="flex flex-wrap lg:flex-col items-stretch sm:items-center lg:items-stretch justify-end gap-2 flex-shrink-0">
                                                <button
                                                    type="button"
                                                    onClick={() => handleConfirm(t.id, product?.title)}
                                                    className="flex-1 sm:flex-none min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-emerald-700 text-white text-sm font-semibold rounded-xl hover:bg-emerald-800 transition shadow-xs cursor-pointer"
                                                >
                                                    <Check size={18} aria-hidden="true" />
                                                    Konfirmasi Diterima
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setRejectTarget({ id: t.id, title: product?.title || 'Produk' })}
                                                    className="flex-1 sm:flex-none min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-red-50 text-red-800 border border-red-200 text-sm font-semibold rounded-xl hover:bg-red-100 transition cursor-pointer"
                                                >
                                                    <XCircle size={17} aria-hidden="true" />
                                                    Tolak
                                                </button>
                                            </div>
                                        </div>

                                        {/* Details Grid (Pickup Address & Contact) */}
                                        <div className="mt-4 pt-4 border-t border-amber-200/60 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                                            {/* Alamat Pengambilan */}
                                            <div className="bg-white/90 p-3.5 rounded-xl border border-amber-100 flex items-start gap-2.5">
                                                <MapPin size={16} className="text-red-500 flex-shrink-0 mt-0.5" />
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <p className="font-semibold text-gray-800">Alamat Penjemputan:</p>
                                                        <a
                                                            href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${pickupAddress}, Desa ${product?.desa || ''}, Kec. ${product?.kecamatan || ''}`)}`}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-2 py-0.5 rounded-md border border-emerald-200 transition"
                                                        >
                                                            <Navigation size={11} />
                                                            Petunjuk Arah Maps
                                                        </a>
                                                    </div>
                                                    <p className="text-gray-700 mt-1 font-medium">{pickupAddress}</p>
                                                    <p className="text-gray-600 text-[11px] mt-0.5">
                                                        Desa {product?.desa}, Kec. {product?.kecamatan}
                                                    </p>
                                                    {product?.pickup_notes && (
                                                        <div className="mt-1.5 p-1.5 bg-amber-50 rounded text-amber-900 text-[11px] border border-amber-200 flex items-start gap-1">
                                                            <Info size={13} className="text-amber-700 shrink-0 mt-0.5" />
                                                            <span><strong>Catatan:</strong> {product.pickup_notes}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Kontak Penjual */}
                                            <div className="bg-white/90 p-3.5 rounded-xl border border-amber-100 flex items-start gap-2.5">
                                                <User size={16} className="text-blue-500 flex-shrink-0 mt-0.5" />
                                                <div className="flex-1 min-w-0">
                                                    <p className="font-semibold text-gray-800">Penjual / Pemilik:</p>
                                                    <p className="text-gray-700 mt-0.5 font-medium">{seller?.name || 'Warga'}</p>
                                                    <div className="flex flex-wrap items-center gap-2 mt-2">
                                                        {(seller?.whatsapp_number || seller?.phone) ? (
                                                            <>
                                                                <a
                                                                    href={`tel:${seller?.whatsapp_number || seller?.phone}`}
                                                                    className="inline-flex items-center gap-1 text-gray-600 hover:text-green-600 font-medium bg-gray-50 px-2 py-0.5 rounded border border-gray-200"
                                                                >
                                                                    <Phone size={12} />
                                                                    {seller?.whatsapp_number || seller?.phone}
                                                                </a>
                                                                <a
                                                                    href={`https://wa.me/${(seller?.whatsapp_number || seller?.phone).replace(/[^0-9]/g, '').replace(/^0/, '62')}?text=${encodeURIComponent(`Halo kak ${seller?.name || ''}, saya dari mitra pengolah limbah organik Replate ingin konfirmasi penjemputan produk "${product?.title}".`)}`}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="inline-flex items-center gap-1 text-emerald-700 hover:text-emerald-800 font-semibold bg-emerald-50 hover:bg-emerald-100 px-2 py-0.5 rounded border border-emerald-200 transition"
                                                                >
                                                                    <MessageCircle size={12} />
                                                                    WhatsApp Penjual
                                                                </a>
                                                            </>
                                                        ) : (
                                                            <span className="text-gray-600 italic text-[11px]">Nomor kontak tidak tercantum</span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="text-center py-12 px-4 border-2 border-dashed border-gray-100 rounded-xl">
                            <div className="w-12 h-12 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 mx-auto mb-3">
                                <Check size={24} />
                            </div>
                            <h3 className="text-sm font-semibold text-gray-800">Semua Penjemputan Selesai</h3>
                            <p className="text-xs text-gray-600 mt-1 max-w-sm mx-auto">
                                {pending.length > 0
                                    ? 'Tidak ada tugas penjemputan yang sesuai dengan filter.'
                                    : 'Saat ini belum ada produk makanan yang dialihkan ke kuota mitra Anda.'}
                            </p>
                        </div>
                    )}
                </div>

                {/* Recent Completed Preview */}
                <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-base font-bold text-gray-900">Penerimaan Terakhir (10 Terakhir)</h2>
                        <Link
                            href="/partner/history"
                            className="text-xs font-semibold text-emerald-800 hover:text-emerald-900 hover:underline"
                        >
                            Lihat Semua
                        </Link>
                    </div>

                    {completed.length > 0 ? (
                        <div className="divide-y divide-gray-100">
                            {completed.map((t) => (
                                <div key={t.id} className="py-3 flex items-center justify-between gap-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                                            <Check size={14} aria-hidden="true" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold text-gray-900">{t.product?.title || 'Produk'}</p>
                                            <p className="text-xs text-gray-600">
                                                {t.product?.quantity} {t.product?.unit} ({t.product?.weight_grams}g) · Penjual: {t.product?.user?.name || 'Warga'} · {new Date(t.updated_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                                            </p>
                                        </div>
                                    </div>
                                    <span className="text-xs font-semibold px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-full">
                                        Tersalurkan
                                    </span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-xs text-gray-600 text-center py-6">Belum ada riwayat penerimaan produk.</p>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}