import { useState, useEffect } from 'react';
import NavbarLayout from '@/Layouts/NavbarLayout';
import AppLayout from '@/Layouts/AppLayout';
import ConfirmModal from '@/Components/ConfirmModal';
import Modal from '@/Components/Modal';
import ProductImage from '@/Components/ui/ProductImage';
import UserAvatar from '@/Components/ui/UserAvatar';
import { formatTimeLeft } from '@/Utils/time';
import { CATEGORY_LABELS, CATEGORY_COLORS } from '@/Utils/productMeta';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    MapPin,
    Scale,
    Clock,
    Tag,
    ShoppingBasket,
    ArrowLeftRight,
    Heart,
    Flag,
    MessageCircle,
    Plus,
    Minus,
    AlertTriangle,
    FileText,
    Camera,
    ShieldCheck,
    Calendar,
    X,
    Coins,
    Star,
    Award,
    ZoomIn,
    ChevronLeft,
    ChevronRight,
} from 'lucide-react';

function Badge({ children, color = 'gray' }) {
    const colors = {
        green: 'bg-emerald-50 text-emerald-800 border-emerald-200',
        purple: 'bg-purple-50 text-purple-800 border-purple-200',
        blue: 'bg-blue-50 text-blue-800 border-blue-200',
        amber: 'bg-amber-50 text-amber-900 border-amber-200',
        red: 'bg-red-50 text-red-800 border-red-200',
        gray: 'bg-gray-100 text-gray-800 border-gray-200',
    };
    return (
        <span className={`inline-flex items-center text-xs font-semibold px-2.5 py-1 rounded-lg border ${colors[color] || colors.gray}`}>
            {children}
        </span>
    );
}

function SpecTile({ icon: Icon, label, value }) {
    return (
        <div className="p-4 rounded-xl bg-gray-50/80 border border-gray-200 flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-white border border-gray-200 flex items-center justify-center flex-shrink-0 text-emerald-700">
                <Icon size={17} aria-hidden="true" />
            </div>
            <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-gray-600">{label}</p>
                <p className="text-sm font-semibold text-gray-900 mt-0.5 leading-snug break-words">{value}</p>
            </div>
        </div>
    );
}

export default function Show({
    product,
    reservedQty = 0,
    availableQty,
    isExpired = false,
    sellerReputation = null,
    dailyDonationQuota = null,
}) {
    const { auth } = usePage().props;
    const isOwner = auth?.user?.id === product.user_id;
    const isSpecialRole = auth?.user?.role === 'admin' || auth?.user?.role === 'partner';
    const isGuest = !auth?.user;

    const currentAvailable = availableQty !== undefined ? availableQty : Math.max(0, (product.quantity ?? 0) - reservedQty);
    const isTerminalStatus = ['sold', 'bartered', 'donated', 'transferred', 'dialihkan_ke_mitra', 'timeout_stage_3', 'expired', 'cancelled'].includes(product.status);
    const isOutOfStock = currentAvailable <= 0;
    const canTransact = !isTerminalStatus && !isExpired && !isOutOfStock;

    const terminalStatusLabels = {
        sold: { title: 'Produk Sudah Terjual', desc: 'Seluruh stok produk ini telah selesai terjual melalui Replate.' },
        bartered: { title: 'Produk Sudah Dibarter', desc: 'Produk ini telah selesai ditukar melalui kesepakatan barter.' },
        donated: { title: 'Donasi Sudah Disalurkan', desc: 'Seluruh stok donasi produk ini telah selesai diklaim warga.' },
        transferred: { title: 'Dialihkan ke Mitra Pengolah', desc: 'Produk ini telah disalurkan ke mitra pengolah pangan desa.' },
        dialihkan_ke_mitra: { title: 'Dialihkan ke Mitra Pengolah', desc: 'Produk ini telah dialihkan ke mitra pengolah pangan desa.' },
        timeout_stage_3: { title: 'Dialihkan ke Mitra Pengolah', desc: 'Batas waktu tayang berakhir dan produk telah dialihkan ke mitra pengolah.' },
        expired: { title: 'Listing Ditutup (Waktu Habis)', desc: 'Batas waktu tayang produk ini telah berakhir dan listing ditutup otomatis sesuai pilihan penjual.' },
        cancelled: { title: 'Produk Dibatalkan', desc: 'Listing produk ini sudah dibatalkan oleh penjual.' },
    };

    const photoList = (Array.isArray(product.all_photos) && product.all_photos.length > 0)
        ? product.all_photos
        : (product.photo ? [product.photo] : []);

    const [buyQty, setBuyQty] = useState(1);
    const [donateQty, setDonateQty] = useState(1);
    const [activePhotoIdx, setActivePhotoIdx] = useState(0);
    const [lightboxOpen, setLightboxOpen] = useState(false);

    useEffect(() => {
        if (!lightboxOpen) return undefined;
        const onKeyDown = (e) => {
            if (e.key === 'Escape') setLightboxOpen(false);
            if (e.key === 'ArrowRight' && photoList.length > 1) {
                setActivePhotoIdx((prev) => (prev + 1) % photoList.length);
            }
            if (e.key === 'ArrowLeft' && photoList.length > 1) {
                setActivePhotoIdx((prev) => (prev - 1 + photoList.length) % photoList.length);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [lightboxOpen, photoList.length]);

    const unitPrice = product.discounted_price ?? product.price ?? 0;
    const totalPrice = unitPrice * buyQty;

    const conditionLabels = {
        layak_konsumsi: 'Layak Konsumsi Langsung',
        layak_olah: 'Perlu Dimasak / Diolah',
        layak_pakan_kompos: 'Pakan Hewan / Kompos',
    };

    const conditionColors = {
        layak_konsumsi: 'green',
        layak_olah: 'amber',
        layak_pakan_kompos: 'red',
    };

    const modeLabels = {
        sell: 'Jual Beli',
        barter: 'Barter',
        sell_and_barter: 'Jual & Barter',
        donate: 'Donasi',
    };

    const categoryLabels = CATEGORY_LABELS;
    const categoryColors = CATEGORY_COLORS;

    const reportReasons = [
        { value: 'salah_tag_kategori', label: 'Tag / Kategori Tidak Sesuai (Misal: Pupuk/Kompos masuk Siap Konsumsi)' },
        { value: 'tidak_sesuai_foto', label: 'Tidak sesuai foto / informasi keliru' },
        { value: 'kondisi_buruk', label: 'Kondisi lebih buruk / basi' },
        { value: 'produk_tidak_layak', label: 'Produk tidak layak konsumsi' },
        { value: 'penipuan', label: 'Indikasi penipuan / informasi palsu' },
        { value: 'produk_dilarang', label: 'Produk dilarang / melanggar aturan desa' },
    ];

    const [reportModal, setReportModal] = useState({
        show: false,
        reason: 'salah_tag_kategori',
        description: '',
        evidence_photo: null,
        evidence_preview: null,
        submitting: false,
    });

    function handleReportPhoto(e) {
        const file = e.target.files[0];
        if (file) {
            setReportModal((prev) => ({
                ...prev,
                evidence_photo: file,
                evidence_preview: URL.createObjectURL(file),
            }));
        }
    }

    function submitReport() {
        setReportModal((prev) => ({ ...prev, submitting: true }));
        const formData = new FormData();
        formData.append('reason', reportModal.reason);
        if (reportModal.description) {
            formData.append('description', reportModal.description);
        }
        if (reportModal.evidence_photo) {
            formData.append('evidence_photo', reportModal.evidence_photo);
        }

        router.post(`/products/${product.id}/report`, formData, {
            forceFormData: true,
            onSuccess: () => {
                setReportModal({
                    show: false,
                    reason: 'tidak_sesuai_foto',
                    description: '',
                    evidence_photo: null,
                    evidence_preview: null,
                    submitting: false,
                });
            },
            onFinish: () => {
                setReportModal((prev) => ({ ...prev, submitting: false }));
            },
        });
    }

    const [confirmModal, setConfirmModal] = useState({
        show: false,
        title: '',
        message: '',
        confirmText: 'Ya, Lanjutkan',
        variant: 'primary',
        onConfirm: () => {},
    });

    const Layout = auth?.user ? AppLayout : NavbarLayout;
    const currentPhoto = photoList[activePhotoIdx] || product.photo;
    const photoSrc = currentPhoto ? `/storage/${currentPhoto}` : '/image/image default.jpg';

    return (
        <Layout title={product.title}>
            <Head title={`${product.title} | Marketplace Replate`} />

            {/* Photo Zoom Lightbox */}
            {lightboxOpen && (
                <div
                    className="fixed inset-0 z-[200] bg-black/85 flex items-center justify-center p-4"
                    onClick={() => setLightboxOpen(false)}
                >
                    <button
                        type="button"
                        onClick={() => setLightboxOpen(false)}
                        aria-label="Tutup perbesar foto"
                        className="absolute top-4 right-4 min-w-[44px] min-h-[44px] flex items-center justify-center text-white bg-black/50 hover:bg-black/70 rounded-xl cursor-pointer"
                    >
                        <X size={24} aria-hidden="true" />
                    </button>
                    {photoList.length > 1 && (
                        <>
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setActivePhotoIdx((prev) => (prev - 1 + photoList.length) % photoList.length);
                                }}
                                aria-label="Foto sebelumnya"
                                className="absolute left-4 min-w-[44px] min-h-[44px] flex items-center justify-center text-white bg-black/50 hover:bg-black/70 rounded-full cursor-pointer"
                            >
                                <ChevronLeft size={24} aria-hidden="true" />
                            </button>
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setActivePhotoIdx((prev) => (prev + 1) % photoList.length);
                                }}
                                aria-label="Foto berikutnya"
                                className="absolute right-4 min-w-[44px] min-h-[44px] flex items-center justify-center text-white bg-black/50 hover:bg-black/70 rounded-full cursor-pointer"
                            >
                                <ChevronRight size={24} aria-hidden="true" />
                            </button>
                        </>
                    )}
                    <img
                        src={photoSrc}
                        alt={product.title}
                        onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = '/image/image default.jpg';
                        }}
                        className="max-w-full max-h-[90vh] rounded-2xl object-contain shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    />
                    {photoList.length > 1 && (
                        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-black/70 text-white text-xs font-bold tabular-nums">
                            {activePhotoIdx + 1} / {photoList.length}
                        </div>
                    )}
                </div>
            )}

            {/* Report Modal */}
            <Modal show={reportModal.show} onClose={() => !reportModal.submitting && setReportModal((prev) => ({ ...prev, show: false }))} maxWidth="md">
                <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2.5 text-red-700">
                            <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
                                <Flag size={20} aria-hidden="true" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">Laporkan Produk</h3>
                                <p className="text-xs text-gray-600">Bantu kami menjaga kelayakan pangan &amp; keamanan komunitas</p>
                            </div>
                        </div>
                        <button
                            type="button"
                            disabled={reportModal.submitting}
                            onClick={() => setReportModal((prev) => ({ ...prev, show: false }))}
                            aria-label="Tutup modal laporan"
                            className="min-w-[36px] min-h-[36px] flex items-center justify-center text-gray-600 hover:text-gray-900 rounded-lg cursor-pointer"
                        >
                            <X size={20} aria-hidden="true" />
                        </button>
                    </div>

                    <div className="space-y-4 mb-6">
                        <div>
                            <label className="block text-xs sm:text-sm font-bold text-gray-800 mb-2">
                                Alasan Pelaporan Produk *
                            </label>
                            <div className="space-y-2">
                                {reportReasons.map((r) => (
                                    <label
                                        key={r.value}
                                        className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition text-xs sm:text-sm ${
                                            reportModal.reason === r.value ? 'border-red-600 bg-red-50 font-bold text-red-950' : 'border-gray-200 hover:border-gray-300 text-gray-700'
                                        }`}
                                    >
                                        <input
                                            type="radio"
                                            name="report_reason"
                                            value={r.value}
                                            checked={reportModal.reason === r.value}
                                            onChange={(e) => setReportModal((prev) => ({ ...prev, reason: e.target.value }))}
                                            className="hidden"
                                        />
                                        <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                            reportModal.reason === r.value ? 'border-red-700' : 'border-gray-300'
                                        }`}>
                                            {reportModal.reason === r.value && <div className="w-2 h-2 rounded-full bg-red-700" />}
                                        </div>
                                        <span>{r.label}</span>
                                    </label>
                                ))}
                            </div>
                            {reportModal.reason === 'salah_tag_kategori' && (
                                <div className="mt-2.5 p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-start gap-2">
                                    <AlertTriangle size={16} className="text-amber-700 mt-0.5 shrink-0" aria-hidden="true" />
                                    <p className="leading-relaxed">
                                        <strong>Pelanggaran Tag Pangan:</strong> Gunakan opsi ini jika produk non-konsumsi manusia (seperti pupuk, kompos, maggot, atau pakan ternak) keliru didaftarkan sebagai <em>&quot;Siap Konsumsi&quot;</em> atau <em>&quot;Perlu Dimasak/Diolah&quot;</em>.
                                    </p>
                                </div>
                            )}
                        </div>

                        <div>
                            <label htmlFor="report-desc" className="block text-xs sm:text-sm font-bold text-gray-800 mb-1.5">
                                Rincian / Kronologi Pelanggaran (Opsional)
                            </label>
                            <textarea
                                id="report-desc"
                                value={reportModal.description}
                                onChange={(e) => setReportModal((prev) => ({ ...prev, description: e.target.value }))}
                                placeholder="Jelaskan kendala produk secara jelas..."
                                rows={3}
                                className="w-full text-xs sm:text-sm border border-gray-300 rounded-xl p-3.5 text-gray-900 placeholder-gray-500 focus:outline-none focus:border-red-700 focus:ring-1 focus:ring-red-700"
                            />
                        </div>

                        <div>
                            <span className="block text-xs sm:text-sm font-bold text-gray-800 mb-1.5">
                                Unggah Bukti Foto (Opsional, JPG/PNG Maks 3MB)
                            </span>
                            {reportModal.evidence_preview ? (
                                <div className="relative inline-block">
                                    <img
                                        src={reportModal.evidence_preview}
                                        alt="Bukti Laporan"
                                        className="w-24 h-24 object-cover rounded-xl border border-gray-300"
                                    />
                                    <button
                                        type="button"
                                        aria-label="Hapus foto bukti"
                                        onClick={() => setReportModal((prev) => ({ ...prev, evidence_photo: null, evidence_preview: null }))}
                                        className="absolute -top-1.5 -right-1.5 p-1 bg-red-700 text-white rounded-full shadow-xs cursor-pointer"
                                    >
                                        <X size={14} aria-hidden="true" />
                                    </button>
                                </div>
                            ) : (
                                <label className="flex items-center gap-2.5 px-4 py-3 border border-dashed border-gray-300 hover:border-red-500 hover:bg-red-50/40 rounded-xl cursor-pointer transition text-xs sm:text-sm text-gray-700 font-medium">
                                    <Camera size={18} className="text-gray-600" aria-hidden="true" />
                                    <span>Pilih foto bukti kondisi produk / kemasan</span>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleReportPhoto}
                                        className="hidden"
                                    />
                                </label>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            disabled={reportModal.submitting}
                            onClick={() => setReportModal((prev) => ({ ...prev, show: false }))}
                            className="flex-1 min-h-[44px] py-3 px-4 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs sm:text-sm font-bold rounded-xl transition cursor-pointer"
                        >
                            Batal
                        </button>
                        <button
                            type="button"
                            disabled={reportModal.submitting}
                            onClick={submitReport}
                            className="flex-1 min-h-[44px] py-3 px-4 bg-red-700 hover:bg-red-800 text-white text-xs sm:text-sm font-bold rounded-xl transition shadow-xs disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
                        >
                            {reportModal.submitting ? 'Mengirim...' : 'Kirim Laporan'}
                        </button>
                    </div>
                </div>
            </Modal>

            <ConfirmModal
                show={confirmModal.show}
                title={confirmModal.title}
                message={confirmModal.message}
                confirmText={confirmModal.confirmText}
                variant={confirmModal.variant}
                onConfirm={confirmModal.onConfirm}
                onClose={() => setConfirmModal((prev) => ({ ...prev, show: false }))}
            />

            <div className="max-w-6xl mx-auto space-y-6">
                {/* Top Navigation Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Link
                        href="/marketplace"
                        className="inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-gray-800 hover:text-emerald-800 transition bg-white border border-gray-200 hover:bg-gray-50 px-4 py-2 rounded-xl shadow-2xs"
                    >
                        <ArrowLeft size={16} aria-hidden="true" />
                        Kembali ke Marketplace
                    </Link>

                    <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-gray-200 text-xs font-semibold text-gray-700">
                        <Clock size={14} className="text-emerald-700" aria-hidden="true" />
                        <span>{canTransact ? formatTimeLeft(product.timeout_at) : 'Arsip Produk'}</span>
                    </div>
                </div>

                {/* Balanced 2-Column Product Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
                    {/* Left Column: Photo + Product Details */}
                    <div className="lg:col-span-7 space-y-6">
                        {/* Photo Gallery Frame */}
                        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-2xs">
                            <div className="relative aspect-[4/3] bg-gray-100 overflow-hidden">
                                <button
                                    type="button"
                                    onClick={() => setLightboxOpen(true)}
                                    aria-label="Perbesar foto produk"
                                    className="group relative w-full h-full block cursor-zoom-in"
                                >
                                    <ProductImage
                                        src={currentPhoto}
                                        alt={product.title}
                                        aspect="aspect-[4/3]"
                                    />
                                    <div className="absolute top-4 left-4 z-10">
                                        <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-950/85 backdrop-blur-xs text-white text-xs font-bold rounded-xl shadow-sm">
                                            <Clock size={14} className="text-emerald-400" aria-hidden="true" />
                                            {formatTimeLeft(product.timeout_at)}
                                        </span>
                                    </div>
                                    <div className="absolute bottom-4 right-4 z-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black/70 text-white text-xs font-semibold opacity-90 group-hover:opacity-100 transition">
                                        <ZoomIn size={14} aria-hidden="true" />
                                        <span>Perbesar Foto</span>
                                    </div>
                                </button>

                                {photoList.length > 1 && (
                                    <>
                                        <span className="absolute top-4 right-4 z-10 px-2.5 py-1 rounded-lg bg-black/70 text-white text-xs font-bold tabular-nums">
                                            {activePhotoIdx + 1} / {photoList.length}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => setActivePhotoIdx((prev) => (prev - 1 + photoList.length) % photoList.length)}
                                            aria-label="Foto sebelumnya"
                                            className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center transition cursor-pointer"
                                        >
                                            <ChevronLeft size={20} aria-hidden="true" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setActivePhotoIdx((prev) => (prev + 1) % photoList.length)}
                                            aria-label="Foto berikutnya"
                                            className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center transition cursor-pointer"
                                        >
                                            <ChevronRight size={20} aria-hidden="true" />
                                        </button>
                                    </>
                                )}
                            </div>

                            {photoList.length > 1 && (
                                <div className="p-3 border-t border-gray-100 bg-gray-50/70 flex gap-2.5 overflow-x-auto">
                                    {photoList.map((imgPath, idx) => (
                                        <button
                                            key={imgPath}
                                            type="button"
                                            onClick={() => setActivePhotoIdx(idx)}
                                            aria-label={`Pilih foto ${idx + 1}`}
                                            className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border-2 flex-shrink-0 transition cursor-pointer ${
                                                activePhotoIdx === idx
                                                    ? 'border-emerald-700 ring-2 ring-emerald-700/20'
                                                    : 'border-gray-200 opacity-75 hover:opacity-100'
                                            }`}
                                        >
                                            <ProductImage
                                                src={imgPath}
                                                alt={`${product.title} thumbnail ${idx + 1}`}
                                                containerClassName="w-full h-full"
                                                aspect="aspect-square"
                                            />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Description & Specifications */}
                        <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-7 space-y-6 shadow-2xs">
                            <div>
                                <h2 className="text-base font-extrabold text-gray-900 mb-2">Deskripsi Produk</h2>
                                <p className="text-sm sm:text-base text-gray-700 leading-relaxed whitespace-pre-line">
                                    {product.description || 'Penjual belum menambahkan deskripsi tambahan.'}
                                </p>
                            </div>

                            <div className="border-t border-gray-100 pt-5">
                                <h2 className="text-sm font-extrabold text-gray-900 uppercase tracking-wider mb-3.5">
                                    Informasi &amp; Kelayakan Pangan
                                </h2>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                    <SpecTile
                                        icon={Scale}
                                        label="Stok &amp; Berat"
                                        value={
                                            reservedQty > 0
                                                ? `${currentAvailable} dari ${product.quantity} ${product.unit} (${reservedQty} dipesan)`
                                                : `${product.quantity} ${product.unit}${product.weight_grams ? ` (${(product.weight_grams / 1000).toFixed(1)} kg)` : ''}`
                                        }
                                    />
                                    <SpecTile
                                        icon={MapPin}
                                        label="Wilayah"
                                        value={`Desa ${product.desa}, ${product.kecamatan || 'Kecamatan belum diatur'}`}
                                    />
                                    <SpecTile
                                        icon={Clock}
                                        label={product.category === 'siap_santap' ? 'Batas Aman Konsumsi' : 'Batas Waktu Tayang'}
                                        value={formatTimeLeft(product.timeout_at)}
                                    />
                                    <SpecTile
                                        icon={Tag}
                                        label="Kategori &amp; Kondisi"
                                        value={`${categoryLabels[product.category]} · ${conditionLabels[product.condition]}`}
                                    />
                                    {product.expired_at && (
                                        <SpecTile
                                            icon={Calendar}
                                            label="Kedaluwarsa Kemasan"
                                            value={new Date(product.expired_at).toLocaleString('id-ID', {
                                                day: 'numeric',
                                                month: 'short',
                                                year: 'numeric',
                                                hour: '2-digit',
                                                minute: '2-digit',
                                            })}
                                        />
                                    )}
                                </div>
                            </div>

                            {/* Pickup Location Details */}
                            {(product.pickup_address || product.pickup_notes) && (
                                <div className="p-4 sm:p-5 bg-stone-50 border border-stone-200 rounded-xl space-y-2">
                                    <div className="flex items-center gap-2">
                                        <MapPin size={16} className="text-emerald-700" aria-hidden="true" />
                                        <p className="text-xs font-bold text-gray-800 uppercase tracking-wide">Lokasi &amp; Catatan Pengambilan</p>
                                    </div>
                                    {product.pickup_address && (
                                        <p className="text-sm font-semibold text-gray-900 pl-6">{product.pickup_address}</p>
                                    )}
                                    {product.pickup_notes && (
                                        <p className="text-xs sm:text-sm text-gray-700 pl-6 flex items-start gap-1.5">
                                            <FileText size={15} className="text-gray-600 mt-0.5 shrink-0" aria-hidden="true" />
                                            <span>{product.pickup_notes}</span>
                                        </p>
                                    )}
                                </div>
                            )}

                            {/* UMKM Hygiene Banner */}
                            {(product.category === 'olahan_umkm' || product.category === 'olahan') && (
                                <div className="p-4 sm:p-5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-start gap-3 text-xs sm:text-sm text-emerald-950">
                                    <ShieldCheck size={18} className="text-emerald-800 mt-0.5 shrink-0" aria-hidden="true" />
                                    <div>
                                        <span className="font-bold">Keamanan Pangan Olahan:</span> Produk ini diolah oleh penjual yang terdata dan terverifikasi izin PIRT atau surat keterangan desa setempat.
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right Column: Action Card & Seller Card */}
                    <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-24">
                        <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-7 space-y-5 shadow-2xs">
                            {/* Badges */}
                            <div className="flex flex-wrap gap-2">
                                <Badge color={categoryColors[product.category] || 'gray'}>
                                    {categoryLabels[product.category]}
                                </Badge>
                                <Badge color={conditionColors[product.condition] || 'gray'}>
                                    {conditionLabels[product.condition]}
                                </Badge>
                                <Badge color="purple">{modeLabels[product.transaction_mode]}</Badge>
                            </div>

                            {/* Title & Price */}
                            <div>
                                <h1 className="text-xl sm:text-2xl font-extrabold leading-snug text-gray-900">
                                    {product.title}
                                </h1>

                                <div className="mt-3">
                                    {product.price ? (
                                        product.discounted_price ? (
                                            <div className="flex items-baseline gap-2 flex-wrap">
                                                <span className="text-3xl font-black text-red-700 tabular-nums">
                                                    Rp {product.discounted_price.toLocaleString('id-ID')}
                                                </span>
                                                <span className="text-sm font-semibold text-gray-600">
                                                    / {product.unit || 'satuan'}
                                                </span>
                                                <span className="text-sm text-gray-600 line-through">
                                                    Rp {product.price.toLocaleString('id-ID')}
                                                </span>
                                                <Badge color="red">-25% Diskon</Badge>
                                            </div>
                                        ) : (
                                            <div className="flex items-baseline gap-2">
                                                <span className="text-3xl font-black text-emerald-800 tabular-nums">
                                                    Rp {product.price.toLocaleString('id-ID')}
                                                </span>
                                                <span className="text-sm font-semibold text-gray-600">
                                                    / {product.unit || 'satuan'}
                                                </span>
                                            </div>
                                        )
                                    ) : (
                                        <span className="text-2xl font-black text-blue-700">
                                            {product.transaction_mode === 'donate' ? 'Donasi Gratis' : 'Barter'}
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Barter note */}
                            {product.barter_description && (
                                <div className="p-4 bg-purple-50 border border-purple-200 rounded-xl space-y-1">
                                    <div className="flex items-center gap-2">
                                        <ArrowLeftRight size={15} className="text-purple-800" aria-hidden="true" />
                                        <p className="text-xs font-bold uppercase tracking-wider text-purple-900">Menerima Barter</p>
                                    </div>
                                    <p className="text-sm text-purple-950 font-medium">{product.barter_description}</p>
                                </div>
                            )}

                            {/* Archive / Unavailable Alert */}
                            {!canTransact && (
                                <div className="p-4 sm:p-5 bg-stone-100 border border-stone-300 rounded-xl text-xs sm:text-sm space-y-3">
                                    <p className="font-bold flex items-center gap-2 text-stone-900">
                                        <Clock size={16} className="text-stone-700 shrink-0" aria-hidden="true" />
                                        {isTerminalStatus
                                            ? (terminalStatusLabels[product.status]?.title || 'Produk Sudah Tidak Tersedia')
                                            : isExpired
                                                ? 'Batas Waktu Tayang Habis'
                                                : 'Seluruh Stok Sedang Dalam Transaksi'}
                                    </p>
                                    <p className="text-stone-700 leading-relaxed">
                                        {isTerminalStatus
                                            ? (terminalStatusLabels[product.status]?.desc || 'Produk ini sudah selesai disalurkan dan hanya ditampilkan sebagai arsip.')
                                            : isExpired
                                                ? 'Waktu tayang produk ini telah berakhir dan sedang menunggu proses pengalihan ke mitra pengolah.'
                                                : `Semua stok produk ini (${product.quantity} ${product.unit}) saat ini sedang diproses dalam transaksi oleh pembeli lain. Jika ada transaksi yang dibatalkan, sisa stok akan kembali tersedia.`}
                                    </p>
                                    <Link
                                        href="/marketplace"
                                        className="w-full min-h-[44px] inline-flex items-center justify-center px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-bold rounded-xl transition"
                                    >
                                        Cari Produk Tersedia di Marketplace
                                    </Link>
                                </div>
                            )}

                            {/* Buy Quantity Box (Logged-in Non-Owner Users) */}
                            {!isOwner && !isSpecialRole && !isGuest && canTransact && (product.transaction_mode === 'sell' || product.transaction_mode === 'sell_and_barter') && ['active', 'timeout_stage_1'].includes(product.status) && (
                                <div className="p-4 bg-gray-50 border border-gray-200 rounded-xl space-y-3">
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="font-bold text-gray-800">Jumlah Pembelian</span>
                                        <span className="text-gray-600 font-semibold">Sisa: {currentAvailable} {product.unit}</span>
                                    </div>
                                    <div className="flex items-center justify-between gap-3 flex-wrap">
                                        <div className="flex items-center gap-1.5 bg-white border border-gray-300 rounded-xl p-1">
                                            <button
                                                type="button"
                                                aria-label="Kurangi jumlah pembelian"
                                                onClick={() => setBuyQty(Math.max(1, buyQty - 1))}
                                                disabled={buyQty <= 1}
                                                className="w-10 h-10 flex items-center justify-center rounded-lg text-gray-700 hover:bg-gray-100 disabled:opacity-30 transition cursor-pointer"
                                            >
                                                <Minus size={16} aria-hidden="true" />
                                            </button>
                                            <input
                                                type="number"
                                                aria-label="Jumlah pembelian"
                                                value={buyQty}
                                                onChange={(e) => {
                                                    const val = parseInt(e.target.value) || 1;
                                                    setBuyQty(Math.min(currentAvailable, Math.max(1, val)));
                                                }}
                                                min={1}
                                                max={currentAvailable}
                                                className="w-14 text-center font-bold text-base border-none p-0 focus:ring-0 text-gray-900"
                                            />
                                            <button
                                                type="button"
                                                aria-label="Tambah jumlah pembelian"
                                                onClick={() => setBuyQty(Math.min(currentAvailable, buyQty + 1))}
                                                disabled={buyQty >= currentAvailable}
                                                className="w-10 h-10 flex items-center justify-center rounded-lg text-gray-700 hover:bg-gray-100 disabled:opacity-30 transition cursor-pointer"
                                            >
                                                <Plus size={16} aria-hidden="true" />
                                            </button>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-xs text-gray-600 font-medium">Total ({buyQty} {product.unit})</p>
                                            <p className="text-xl font-extrabold text-emerald-800 tabular-nums">Rp {totalPrice.toLocaleString('id-ID')}</p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Guest CTA Box */}
                            {isGuest && canTransact && (
                                <div className="space-y-3">
                                    <div className="p-4 sm:p-5 bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-3">
                                        <div className="flex items-center gap-2 text-emerald-950 font-bold text-sm">
                                            <ShoppingBasket size={18} className="text-emerald-700" aria-hidden="true" />
                                            Tertarik dengan Produk Ini?
                                        </div>
                                        <p className="text-xs sm:text-sm text-emerald-900 leading-relaxed">
                                            Masuk atau daftar akun Replate untuk membeli, mengajukan barter, mengklaim donasi, dan berkoordinasi via chat.
                                        </p>
                                        <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                                            <Link
                                                href="/login"
                                                className="flex-1 min-h-[44px] inline-flex items-center justify-center py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl transition text-xs sm:text-sm"
                                            >
                                                Masuk ke Akun
                                            </Link>
                                            <Link
                                                href="/register"
                                                className="flex-1 min-h-[44px] inline-flex items-center justify-center py-2.5 bg-white hover:bg-gray-50 text-gray-800 border border-gray-300 font-bold rounded-xl transition text-xs sm:text-sm"
                                            >
                                                Daftar Akun Warga
                                            </Link>
                                        </div>
                                    </div>

                                    <Link
                                        href="/login"
                                        className="w-full min-h-[44px] flex items-center justify-center gap-2 py-2.5 text-xs sm:text-sm font-bold text-gray-800 bg-gray-100 hover:bg-gray-200 rounded-xl transition"
                                    >
                                        <MessageCircle size={17} aria-hidden="true" />
                                        Chat dengan Penjual (Perlu Masuk)
                                    </Link>
                                </div>
                            )}

                            {/* Action Buttons (Logged-in Non-Owner Users) */}
                            {!isOwner && !isSpecialRole && !isGuest && canTransact && (
                                <div className="space-y-3">
                                    <div className="flex flex-col sm:flex-row gap-2.5">
                                        {(product.transaction_mode === 'sell' || product.transaction_mode === 'sell_and_barter') &&
                                         ['active', 'timeout_stage_1'].includes(product.status) && (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setConfirmModal({
                                                        show: true,
                                                        title: 'Konfirmasi Pembelian',
                                                        message: `Beli ${buyQty} ${product.unit} "${product.title}" seharga Rp ${totalPrice.toLocaleString('id-ID')}?`,
                                                        confirmText: 'Beli Sekarang',
                                                        variant: 'success',
                                                        onConfirm: () => router.post(`/products/${product.id}/buy`, { quantity: buyQty }),
                                                    });
                                                }}
                                                className="flex-1 min-h-[44px] flex items-center justify-center gap-2 py-3 px-4 bg-emerald-700 text-white font-bold rounded-xl hover:bg-emerald-800 transition text-sm cursor-pointer"
                                            >
                                                <ShoppingBasket size={18} aria-hidden="true" />
                                                Beli ({buyQty} {product.unit})
                                            </button>
                                        )}

                                        {(product.transaction_mode === 'barter' || product.transaction_mode === 'sell_and_barter') &&
                                         ['active', 'timeout_stage_1'].includes(product.status) && (
                                            <Link
                                                href={`/products/${product.id}/barter`}
                                                className="flex-1 min-h-[44px] flex items-center justify-center gap-2 py-3 px-4 bg-purple-700 text-white font-bold rounded-xl hover:bg-purple-800 transition text-sm"
                                            >
                                                <ArrowLeftRight size={18} aria-hidden="true" />
                                                Ajukan Barter
                                            </Link>
                                        )}
                                    </div>

                                    {(product.transaction_mode === 'donate' || product.status === 'timeout_stage_2') && (
                                        <div className="space-y-3">
                                            {dailyDonationQuota && (
                                                <div className={`px-3.5 py-2.5 rounded-xl border text-xs font-medium flex items-center justify-between gap-2 ${
                                                    dailyDonationQuota.used >= dailyDonationQuota.limit
                                                        ? 'bg-amber-50 border-amber-200 text-amber-900'
                                                        : 'bg-blue-50/70 border-blue-200 text-blue-900'
                                                }`}>
                                                    <span>Kuota klaim donasi harian Anda</span>
                                                    <span className="font-bold">{dailyDonationQuota.used} / {dailyDonationQuota.limit} hari ini</span>
                                                </div>
                                            )}

                                            {dailyDonationQuota && dailyDonationQuota.used >= dailyDonationQuota.limit ? (
                                                <button
                                                    type="button"
                                                    disabled
                                                    className="w-full min-h-[44px] flex items-center justify-center gap-2 py-3 bg-gray-200 text-gray-700 font-bold rounded-xl cursor-not-allowed text-sm"
                                                >
                                                    <Clock size={18} aria-hidden="true" />
                                                    Batas Klaim Harian Tercapai ({dailyDonationQuota.limit}/hari)
                                                </button>
                                            ) : (
                                                <>
                                                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl space-y-2.5">
                                                        <div className="flex items-center justify-between text-xs">
                                                            <span className="font-bold text-blue-950">Jumlah Donasi Diambil</span>
                                                            <span className="text-blue-900 font-bold">Tersedia: {currentAvailable} {product.unit}</span>
                                                        </div>
                                                        <div className="flex items-center justify-between gap-3">
                                                            <div className="flex items-center gap-1.5 bg-white border border-blue-300 rounded-xl p-1">
                                                                <button
                                                                    type="button"
                                                                    aria-label="Kurangi jumlah donasi"
                                                                    onClick={() => setDonateQty(Math.max(1, donateQty - 1))}
                                                                    disabled={donateQty <= 1}
                                                                    className="w-10 h-10 flex items-center justify-center rounded-lg text-gray-700 hover:bg-gray-100 disabled:opacity-30 transition cursor-pointer"
                                                                >
                                                                    <Minus size={16} aria-hidden="true" />
                                                                </button>
                                                                <input
                                                                    type="number"
                                                                    aria-label="Jumlah donasi"
                                                                    value={donateQty}
                                                                    onChange={(e) => {
                                                                        const val = parseInt(e.target.value) || 1;
                                                                        setDonateQty(Math.min(currentAvailable, Math.max(1, val)));
                                                                    }}
                                                                    min={1}
                                                                    max={currentAvailable}
                                                                    className="w-14 text-center font-bold text-base border-none p-0 focus:ring-0 text-blue-900"
                                                                />
                                                                <button
                                                                    type="button"
                                                                    aria-label="Tambah jumlah donasi"
                                                                    onClick={() => setDonateQty(Math.min(currentAvailable, donateQty + 1))}
                                                                    disabled={donateQty >= currentAvailable}
                                                                    className="w-10 h-10 flex items-center justify-center rounded-lg text-gray-700 hover:bg-gray-100 disabled:opacity-30 transition cursor-pointer"
                                                                >
                                                                    <Plus size={16} aria-hidden="true" />
                                                                </button>
                                                            </div>
                                                            <span className="text-sm font-extrabold text-blue-900">
                                                                {donateQty} {product.unit} (Gratis)
                                                            </span>
                                                        </div>
                                                    </div>

                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setConfirmModal({
                                                                show: true,
                                                                title: 'Klaim Donasi Makanan',
                                                                message: `Klaim ${donateQty} ${product.unit} donasi "${product.title}"?`,
                                                                confirmText: 'Klaim Sekarang',
                                                                variant: 'primary',
                                                                onConfirm: () => router.post(`/products/${product.id}/claim-donation`, { quantity: donateQty }),
                                                            });
                                                        }}
                                                        className="w-full min-h-[44px] flex items-center justify-center gap-2 py-3 bg-blue-700 text-white font-bold rounded-xl hover:bg-blue-800 transition text-sm cursor-pointer"
                                                    >
                                                        <Heart size={18} aria-hidden="true" />
                                                        Klaim {donateQty} {product.unit} Donasi
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    )}

                                    <div className="pt-2 border-t border-gray-100 space-y-2">
                                        <Link
                                            href={`/products/${product.id}/chat`}
                                            className="w-full min-h-[44px] flex items-center justify-center gap-2 py-2.5 text-xs sm:text-sm font-bold text-gray-800 bg-gray-100 hover:bg-gray-200 rounded-xl transition"
                                        >
                                            <MessageCircle size={17} aria-hidden="true" />
                                            Chat dengan Penjual
                                        </Link>

                                        <button
                                            type="button"
                                            onClick={() => setReportModal((prev) => ({ ...prev, show: true }))}
                                            className="w-full min-h-[44px] flex items-center justify-center gap-2 py-2 text-xs sm:text-sm font-semibold text-gray-600 hover:text-red-700 hover:bg-red-50 rounded-xl transition cursor-pointer"
                                        >
                                            <Flag size={15} aria-hidden="true" />
                                            Laporkan Produk Ini
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Owner Actions */}
                            {isOwner && (
                                <div className="flex gap-3 pt-2 border-t border-gray-100">
                                    <Link
                                        href={`/products/${product.id}/edit`}
                                        className="flex-1 min-h-[44px] inline-flex items-center justify-center py-3 bg-gray-100 text-gray-800 font-bold rounded-xl hover:bg-gray-200 transition text-sm"
                                    >
                                        Edit Produk
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setConfirmModal({
                                                show: true,
                                                title: 'Hapus Produk',
                                                message: `Apakah Anda yakin ingin menghapus produk "${product.title}"? Tindakan ini tidak dapat dibatalkan.`,
                                                confirmText: 'Hapus Produk',
                                                variant: 'danger',
                                                onConfirm: () => router.delete(`/products/${product.id}`),
                                            });
                                        }}
                                        className="flex-1 min-h-[44px] py-3 bg-red-50 text-red-800 border border-red-200 font-bold rounded-xl hover:bg-red-100 transition text-sm cursor-pointer"
                                    >
                                        Hapus Produk
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Seller Profile & Reputation Card */}
                        {product.user && (
                            <Link
                                href={`/user/${product.user.id}`}
                                className="block bg-white border border-gray-200 rounded-2xl p-5 hover:border-emerald-300 transition group shadow-2xs space-y-3.5"
                            >
                                <div className="flex items-center justify-between gap-3">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <UserAvatar
                                            src={product.user.profile_photo}
                                            name={product.user.name}
                                            sizeClass="w-11 h-11"
                                            textClass="text-base"
                                            className="border border-emerald-200"
                                        />
                                        <div className="min-w-0">
                                            <p className="text-[11px] font-bold text-gray-600 uppercase tracking-wider">Penjual / Pemilik</p>
                                            <div className="flex items-center gap-1.5 flex-wrap mt-0.5">
                                                <p className="text-sm sm:text-base font-bold text-gray-900 group-hover:text-emerald-800 transition truncate">
                                                    {product.user.name}
                                                </p>
                                                {product.user.role === 'verified_seller' && (
                                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-md text-[11px] font-bold">
                                                        <ShieldCheck size={12} className="text-emerald-700" aria-hidden="true" />
                                                        Verified
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800 shrink-0">
                                        Profil
                                        <ChevronRight size={15} className="group-hover:translate-x-0.5 transition" aria-hidden="true" />
                                    </span>
                                </div>

                                <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-gray-100 text-xs">
                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 font-bold">
                                        <Coins size={13} className="text-amber-700" aria-hidden="true" />
                                        {sellerReputation?.points ?? product.user.points ?? 0} RePoin
                                    </span>
                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 font-semibold">
                                        <Award size={13} className="text-emerald-700" aria-hidden="true" />
                                        {sellerReputation?.level_title || 'Warga Peduli'}
                                    </span>
                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gray-50 border border-gray-200 text-gray-800 font-semibold">
                                        <Star size={13} className="text-amber-500 fill-amber-400" aria-hidden="true" />
                                        {sellerReputation?.rating_count > 0
                                            ? `${Number(sellerReputation.rating_avg).toFixed(1)} (${sellerReputation.rating_count} ulasan)`
                                            : 'Belum ada ulasan'}
                                    </span>
                                    <span className="text-gray-600 font-medium ml-auto">
                                        {sellerReputation?.completed_tx ?? 0} selesai
                                    </span>
                                </div>
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </Layout>
    );
}
