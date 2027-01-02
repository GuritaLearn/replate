import { useState } from 'react';
import NavbarLayout from '@/Layouts/NavbarLayout';
import Modal from '@/Components/Modal';
import ProductImage from '@/Components/ui/ProductImage';
import UserAvatar from '@/Components/ui/UserAvatar';
import { formatTimeLeftShort } from '@/Utils/time';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    User,
    Package,
    Scale,
    TrendingUp,
    Clock,
    MapPin,
    ShieldCheck,
    CheckCircle2,
    Flag,
    X,
    Camera,
    Star,
    MessageCircle,
    Award,
    Sparkles,
    Heart,
    RefreshCw,
    Calendar,
    ExternalLink,
    AlertCircle,
    ChevronRight,
    Leaf,
    ShoppingBag,
    Coins
} from 'lucide-react';

const userReportReasons = [
    { value: 'penipuan_transaksi', label: 'Penipuan Transaksi / Pembayaran / Barter' },
    { value: 'pelecehan_abusive', label: 'Perilaku Kasar, Ancaman, atau Pelecehan' },
    { value: 'akun_palsu', label: 'Akun Palsu / Identitas Meragukan' },
    { value: 'ghosting_tidak_hadir', label: 'Tidak Hadir / Membatalkan Sepihak Berulang Kali' },
    { value: 'spam_promosi', label: 'Spam / Promosi Ilegal' },
    { value: 'lainnya', label: 'Pelanggaran Aturan Desa Lainnya' },
];

export default function Profile({
    seller,
    products = [],
    archivedProducts = [],
    reviews = [],
    ratings = { average: 0, count: 0, distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 } },
    badges = [],
    totalBadgesUnlocked = 0,
    impactStats = {},
    stats = { totalProducts: 0, totalSold: 0, totalWeight: 0, totalBarter: 0, totalDonation: 0 }
}) {
    const { auth } = usePage().props;
    const isSelf = auth?.user?.id === seller.id;
    const isVerified = seller.role === 'verified_seller';

    const [activeTab, setActiveTab] = useState('products'); // 'products' | 'reviews' | 'badges'

    const [reportModal, setReportModal] = useState({
        show: false,
        reason: 'penipuan_transaksi',
        description: '',
        evidence_photo: null,
        evidence_preview: null,
        submitting: false,
    });

    function handleReportPhoto(e) {
        const file = e.target.files[0];
        if (file) {
            setReportModal(prev => ({
                ...prev,
                evidence_photo: file,
                evidence_preview: URL.createObjectURL(file),
            }));
        }
    }

    function submitUserReport(e) {
        e.preventDefault();
        setReportModal(prev => ({ ...prev, submitting: true }));

        const formData = new FormData();
        formData.append('reason', reportModal.reason);
        formData.append('description', reportModal.description);
        if (reportModal.evidence_photo) {
            formData.append('evidence_photo', reportModal.evidence_photo);
        }

        router.post(`/users/${seller.id}/report`, formData, {
            forceFormData: true,
            onSuccess: () => {
                setReportModal({
                    show: false,
                    reason: 'penipuan_transaksi',
                    description: '',
                    evidence_photo: null,
                    evidence_preview: null,
                    submitting: false,
                });
            },
            onFinish: () => {
                setReportModal(prev => ({ ...prev, submitting: false }));
            },
        });
    }

    const weightKg = (stats.totalWeight / 1000).toFixed(1);
    const co2SavedKg = (stats.totalWeight / 1000 * 2.5).toFixed(1);

    return (
        <NavbarLayout title={`Profil | ${seller.name}`}>
            <Head title={`Profil | ${seller.name}`} />

            {/* Modal Laporkan Pengguna / Akun */}
            <Modal show={reportModal.show} onClose={() => !reportModal.submitting && setReportModal(prev => ({ ...prev, show: false }))} maxWidth="md">
                <form onSubmit={submitUserReport} className="p-6">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2.5 text-red-600">
                            <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
                                <Flag size={20} />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">Laporkan Akun Pengguna</h3>
                                <p className="text-xs text-gray-500">Kirim laporan terkait akun "{seller.name}" ke Admin BUMDes</p>
                            </div>
                        </div>
                        <button
                            type="button"
                            disabled={reportModal.submitting}
                            onClick={() => setReportModal(prev => ({ ...prev, show: false }))}
                            aria-label="Tutup dialog"
                            className="min-w-[44px] min-h-[44px] flex items-center justify-center text-gray-600 hover:text-gray-900 p-2 rounded-lg hover:bg-gray-100 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-600"
                        >
                            <X size={18} aria-hidden="true" />
                        </button>
                    </div>

                    <div className="space-y-4 mb-6">
                        <fieldset>
                            <legend className="block text-xs font-semibold text-gray-700 mb-2">
                                Kategori Pelanggaran *
                            </legend>
                            <div className="space-y-1.5">
                                {userReportReasons.map((r) => (
                                    <label
                                        key={r.value}
                                        className={`flex items-center gap-3 p-3 min-h-[44px] rounded-xl border-2 cursor-pointer transition text-xs ${reportModal.reason === r.value ? 'border-red-600 bg-red-50/60 font-semibold text-red-950' : 'border-gray-200 hover:border-gray-300 text-gray-700'
                                            }`}
                                    >
                                        <input
                                            type="radio"
                                            name="user_report_reason"
                                            value={r.value}
                                            checked={reportModal.reason === r.value}
                                            onChange={(e) => setReportModal(prev => ({ ...prev, reason: e.target.value }))}
                                            className="sr-only"
                                        />
                                        <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${reportModal.reason === r.value ? 'border-red-600' : 'border-gray-400'
                                            }`}>
                                            {reportModal.reason === r.value && <div className="w-2 h-2 rounded-full bg-red-600" />}
                                        </div>
                                        <span>{r.label}</span>
                                    </label>
                                ))}
                            </div>
                        </fieldset>

                        <div>
                            <label htmlFor="user-report-description" className="block text-xs font-semibold text-gray-700 mb-1.5">
                                Kronologi & Penjelasan Masalah *
                            </label>
                            <textarea
                                id="user-report-description"
                                required
                                value={reportModal.description}
                                onChange={(e) => setReportModal(prev => ({ ...prev, description: e.target.value }))}
                                placeholder="Jelaskan secara rinci tindakan pengguna yang merugikan (cantumkan detail waktu/transaksi jika ada)..."
                                rows={3}
                                className="w-full text-xs border border-gray-300 rounded-xl p-3 focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600"
                            />
                        </div>

                        <div>
                            <label htmlFor="user-report-evidence" className="block text-xs font-semibold text-gray-700 mb-1.5">
                                Unggah Bukti Tangkapan Layar / Foto (Opsional, Maks 3MB)
                            </label>
                            {reportModal.evidence_preview ? (
                                <div className="relative inline-block">
                                    <img
                                        src={reportModal.evidence_preview}
                                        alt="Bukti Laporan"
                                        width={96}
                                        height={96}
                                        className="w-24 h-24 object-cover rounded-xl border border-gray-200"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setReportModal(prev => ({ ...prev, evidence_photo: null, evidence_preview: null }))}
                                        aria-label="Hapus foto bukti"
                                        className="absolute -top-2 -right-2 w-7 h-7 flex items-center justify-center bg-red-700 text-white rounded-full shadow-sm hover:bg-red-800 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700"
                                    >
                                        <X size={12} aria-hidden="true" />
                                    </button>
                                </div>
                            ) : (
                                <label
                                    htmlFor="user-report-evidence"
                                    className="flex items-center gap-2.5 min-h-[44px] px-3.5 py-2.5 border border-dashed border-gray-300 hover:border-red-400 hover:bg-red-50/30 rounded-xl cursor-pointer transition text-xs text-gray-700"
                                >
                                    <Camera size={16} className="text-gray-600" aria-hidden="true" />
                                    <span>Pilih screenshot percakapan / bukti transaksi</span>
                                    <input
                                        id="user-report-evidence"
                                        type="file"
                                        accept="image/*"
                                        onChange={handleReportPhoto}
                                        className="sr-only"
                                    />
                                </label>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            disabled={reportModal.submitting}
                            onClick={() => setReportModal(prev => ({ ...prev, show: false }))}
                            className="flex-1 min-h-[44px] py-2.5 px-4 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-semibold rounded-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-600"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={reportModal.submitting || !reportModal.description}
                            className="flex-1 min-h-[44px] py-2.5 px-4 bg-red-700 hover:bg-red-800 text-white text-xs font-semibold rounded-xl transition shadow-sm disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700 focus-visible:ring-offset-2"
                        >
                            {reportModal.submitting ? 'Mengirim...' : 'Kirim Laporan'}
                        </button>
                    </div>
                </form>
            </Modal>

            <div className="max-w-5xl mx-auto space-y-6 pb-12">
                {/* Hero / Cover Card */}
                <div className="relative bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
                    {/* Header Banner */}
                    <div className="h-20 sm:h-24 bg-gradient-to-r from-emerald-900 via-emerald-800 to-emerald-700" aria-hidden="true"></div>

                    {/* Profile Detail Strip */}
                    <div className="px-4 sm:px-6 pb-6 relative">
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                            {/* Avatar & Main Info */}
                            <div className="flex flex-col sm:flex-row sm:items-start gap-3.5 sm:gap-5 min-w-0 flex-1">
                                <div className="relative -mt-10 sm:-mt-12 shrink-0 self-start">
                                    <UserAvatar
                                        src={seller.profile_photo}
                                        name={seller.name}
                                        sizeClass="w-20 h-20 sm:w-24 sm:h-24"
                                        textClass="text-2xl sm:text-3xl"
                                        roundedClass="rounded-2xl"
                                        className="border-4 border-white ring-1 ring-emerald-200 shadow-sm"
                                    />

                                    {isVerified && (
                                        <div
                                            title="Penjual Olahan Terverifikasi"
                                            className="absolute -bottom-1 -right-1 bg-emerald-700 text-white p-1 rounded-lg border-2 border-white shadow-xs"
                                        >
                                            <CheckCircle2 size={15} aria-hidden="true" />
                                        </div>
                                    )}
                                </div>

                                <div className="space-y-1.5 pt-0 sm:pt-3.5 min-w-0 flex-1">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">{seller.name}</h1>
                                        {isVerified && (
                                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-full text-xs font-semibold">
                                                <CheckCircle2 size={13} className="text-emerald-700" aria-hidden="true" />
                                                Terverifikasi
                                            </span>
                                        )}
                                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-amber-50 border border-amber-200 text-amber-900 rounded-full text-xs font-semibold">
                                            <Coins size={12} className="text-amber-800" aria-hidden="true" />
                                            {seller.points ?? 0} RePoin
                                        </span>
                                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-stone-100 border border-stone-200 text-stone-800 rounded-full text-xs font-semibold">
                                            <Award size={12} className="text-emerald-800" aria-hidden="true" />
                                            {seller.level_title || impactStats?.level_title || 'Warga Peduli'}
                                        </span>
                                        {seller.is_blacklisted && (
                                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-red-100 text-red-800 rounded-full text-xs font-semibold">
                                                Non-Aktif
                                            </span>
                                        )}
                                    </div>

                                    <div className="flex flex-wrap items-center gap-y-1 gap-x-2.5 text-xs text-gray-600">
                                        <span className="flex items-center gap-1">
                                            <MapPin size={13} className="text-gray-500 shrink-0" aria-hidden="true" />
                                            {seller.desa || seller.kecamatan
                                                ? `${seller.desa ? `Desa ${seller.desa}` : ''}${seller.desa && seller.kecamatan ? ', ' : ''}${seller.kecamatan ? `Kec. ${seller.kecamatan}` : ''}`
                                                : 'Lokasi belum diset'}
                                        </span>
                                        <span aria-hidden="true">•</span>
                                        <span className="flex items-center gap-1">
                                            <Calendar size={13} className="text-gray-500 shrink-0" aria-hidden="true" />
                                            Bergabung sejak {seller.created_at}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex flex-wrap items-center gap-2.5 pt-1 sm:pt-3.5 shrink-0">
                                {isSelf ? (
                                    <Link
                                        href="/profile"
                                        className="inline-flex items-center justify-center min-h-[44px] px-4 py-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 text-xs font-semibold rounded-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2"
                                    >
                                        Edit Profil Saya
                                    </Link>
                                ) : (
                                    <>
                                        {auth?.user && (
                                            <Link
                                                href={`/chat/${seller.id}`}
                                                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-semibold shadow-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2"
                                            >
                                                <MessageCircle size={15} aria-hidden="true" />
                                                Kirim Pesan
                                            </Link>
                                        )}
                                        {auth?.user && (
                                            <button
                                                type="button"
                                                onClick={() => setReportModal(prev => ({ ...prev, show: true }))}
                                                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 border border-gray-300 text-gray-700 hover:text-red-700 hover:border-red-300 hover:bg-red-50 rounded-xl text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700 focus-visible:ring-offset-2"
                                                title="Laporkan akun ke Admin"
                                                aria-label="Laporkan akun ke Admin"
                                            >
                                                <Flag size={14} aria-hidden="true" />
                                                <span className="hidden sm:inline">Laporkan</span>
                                            </button>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>

                        {/* Verified Seller Note */}
                        {isVerified && (
                            <div className="mt-5 p-3.5 bg-emerald-50/80 border border-emerald-200 rounded-xl flex items-center gap-3 text-xs text-emerald-950">
                                <div className="p-1.5 bg-emerald-700 text-white rounded-lg shrink-0">
                                    <CheckCircle2 size={16} aria-hidden="true" />
                                </div>
                                <div className="space-y-0.5">
                                    <p className="font-semibold text-emerald-950">Penjual Olahan Pangan Terverifikasi BUMDes</p>
                                    <p className="text-emerald-900 text-[11px]">
                                        Dapur dan standar kebersihan telah diverifikasi oleh koordinator desa.
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* Quick Stats Grid */}
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-5">
                            <div className="col-span-2 md:col-span-1 bg-amber-50/80 border border-amber-200 rounded-xl p-3.5 text-center">
                                <div className="flex items-center justify-center gap-1 text-amber-800 mb-0.5">
                                    <Coins size={16} aria-hidden="true" />
                                    <span className="text-base sm:text-lg font-bold text-gray-900">
                                        {seller.points ?? 0}
                                    </span>
                                </div>
                                <p className="text-[11px] text-amber-900 font-semibold">
                                    RePoin Komunitas
                                </p>
                            </div>

                            <div className="bg-white border border-gray-200 rounded-xl p-3.5 text-center">
                                <div className="flex items-center justify-center gap-1 text-amber-600 mb-0.5">
                                    <Star size={16} className="fill-amber-400" aria-hidden="true" />
                                    <span className="text-base sm:text-lg font-bold text-gray-900">
                                        {ratings.average > 0 ? ratings.average.toFixed(1) : 'Baru'}
                                    </span>
                                </div>
                                <p className="text-[11px] text-gray-600 font-medium">
                                    {ratings.count > 0 ? `${ratings.count} Ulasan` : 'Belum ada ulasan'}
                                </p>
                            </div>

                            <div className="bg-white border border-gray-200 rounded-xl p-3.5 text-center">
                                <p className="text-base sm:text-lg font-bold text-gray-900">
                                    {weightKg} <span className="text-xs font-normal text-gray-600">kg</span>
                                </p>
                                <p className="text-[11px] text-gray-600 font-medium">Pangan Diselamatkan</p>
                            </div>

                            <div className="bg-white border border-gray-200 rounded-xl p-3.5 text-center">
                                <p className="text-base sm:text-lg font-bold text-gray-900">{stats.totalSold}</p>
                                <p className="text-[11px] text-gray-600 font-medium">Transaksi Selesai</p>
                            </div>

                            <div className="bg-white border border-gray-200 rounded-xl p-3.5 text-center">
                                <p className="text-base sm:text-lg font-bold text-gray-900">{products.length}</p>
                                <p className="text-[11px] text-gray-600 font-medium">Produk di Etalase</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Navigation Tabs */}
                <div role="tablist" aria-label="Menu profil penjual" className="flex items-center gap-1 sm:gap-2 border-b border-gray-200 overflow-x-auto">
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'products'}
                        onClick={() => setActiveTab('products')}
                        className={`flex items-center gap-2 min-h-[44px] px-3 sm:px-4 py-3 text-xs sm:text-sm font-semibold border-b-2 transition whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 ${activeTab === 'products'
                                ? 'border-emerald-700 text-emerald-800'
                                : 'border-transparent text-gray-600 hover:text-gray-900'
                            }`}
                    >
                        <ShoppingBag size={16} aria-hidden="true" />
                        <span>Etalase Produk</span>
                        <span className="ml-1 px-2 py-0.5 bg-gray-100 text-gray-700 rounded-full text-[11px] font-semibold">
                            {products.length}
                        </span>
                    </button>

                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'reviews'}
                        onClick={() => setActiveTab('reviews')}
                        className={`flex items-center gap-2 min-h-[44px] px-3 sm:px-4 py-3 text-xs sm:text-sm font-semibold border-b-2 transition whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 ${activeTab === 'reviews'
                                ? 'border-emerald-700 text-emerald-800'
                                : 'border-transparent text-gray-600 hover:text-gray-900'
                            }`}
                    >
                        <Star size={16} aria-hidden="true" />
                        <span>Ulasan & Penilaian</span>
                        <span className="ml-1 px-2 py-0.5 bg-gray-100 text-gray-700 rounded-full text-[11px] font-semibold">
                            {ratings.count}
                        </span>
                    </button>

                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'badges'}
                        onClick={() => setActiveTab('badges')}
                        className={`flex items-center gap-2 min-h-[44px] px-3 sm:px-4 py-3 text-xs sm:text-sm font-semibold border-b-2 transition whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 ${activeTab === 'badges'
                                ? 'border-emerald-700 text-emerald-800'
                                : 'border-transparent text-gray-600 hover:text-gray-900'
                            }`}
                    >
                        <Award size={16} aria-hidden="true" />
                        <span>Lencana & Dampak</span>
                        <span className="ml-1 px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full text-[11px] font-semibold">
                            {totalBadgesUnlocked}
                        </span>
                    </button>
                </div>

                {/* Tab 1: Products */}
                {activeTab === 'products' && (
                    <div className="space-y-8">
                        {products.length > 0 ? (
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                {products.map((product) => (
                                    <Link
                                        key={product.id}
                                        href={`/products/${product.id}`}
                                        className="bg-white rounded-2xl border border-gray-200 overflow-hidden hover:shadow-lg hover:border-emerald-500 transition duration-200 flex flex-col justify-between group"
                                    >
                                        <div className="aspect-[4/3] bg-gray-100 relative overflow-hidden">
                                            <ProductImage
                                                src={product.photo}
                                                alt={product.title || 'Foto Produk'}
                                                aspect="aspect-[4/3]"
                                                className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                                            />

                                            {/* Transaction Mode Badge */}
                                            <div className="absolute top-2 left-2">
                                                {product.transaction_mode === 'donate' ? (
                                                    <span className="px-2 py-0.5 bg-rose-700 text-white rounded-lg text-[10px] font-bold shadow-xs">
                                                        Donasi Gratis
                                                    </span>
                                                ) : product.transaction_mode === 'barter' ? (
                                                    <span className="px-2 py-0.5 bg-purple-700 text-white rounded-lg text-[10px] font-bold shadow-xs">
                                                        Barter Pangan
                                                    </span>
                                                ) : (
                                                    <span className="px-2 py-0.5 bg-emerald-700 text-white rounded-lg text-[10px] font-bold shadow-xs">
                                                        Jual Terjangkau
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        <div className="p-3.5 flex flex-col flex-1 justify-between">
                                            <div>
                                                <h3 className="text-sm font-bold text-gray-900 group-hover:text-emerald-800 transition line-clamp-1">
                                                    {product.title}
                                                </h3>
                                                <p className="text-[11px] text-gray-600 mt-1 flex items-center gap-1.5">
                                                    <span>{product.quantity} {product.unit}</span>
                                                    <span aria-hidden="true">·</span>
                                                    <span className="flex items-center gap-0.5 text-amber-700 font-medium">
                                                        <Clock size={11} aria-hidden="true" />
                                                        {formatTimeLeftShort(product.timeout_at)}
                                                    </span>
                                                </p>
                                            </div>

                                            <div className="mt-3 pt-2.5 border-t border-gray-100 flex items-center justify-between">
                                                {product.price ? (
                                                    <p className="text-sm font-extrabold text-emerald-800">
                                                        Rp {product.price.toLocaleString('id-ID')}
                                                        <span className="text-[10px] text-gray-600 font-normal">/{product.unit || 'item'}</span>
                                                    </p>
                                                ) : (
                                                    <p className="text-xs font-bold text-purple-800 uppercase tracking-wide">
                                                        {product.transaction_mode === 'donate' ? 'Gratis' : 'Tukar Produk'}
                                                    </p>
                                                )}

                                                <span className="text-[11px] text-emerald-700 font-semibold group-hover:translate-x-0.5 transition flex items-center">
                                                    Lihat <ChevronRight size={13} aria-hidden="true" />
                                                </span>
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-14 bg-white rounded-3xl border border-gray-200 p-8 shadow-xs">
                                <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center text-gray-500 mx-auto mb-3">
                                    <Package size={28} aria-hidden="true" />
                                </div>
                                <h3 className="text-sm font-bold text-gray-900">Belum Ada Produk Aktif</h3>
                                <p className="text-xs text-gray-600 mt-1 max-w-sm mx-auto">
                                    Penjual ini sedang tidak memiliki listing makanan berlebih yang tersedia saat ini.
                                </p>
                            </div>
                        )}

                        {archivedProducts.length > 0 && (
                            <div className="space-y-3 pt-2">
                                <div className="flex items-center justify-between gap-2">
                                    <h3 className="text-sm font-bold text-gray-900">
                                        Riwayat Produk Habis &amp; Tersalurkan
                                    </h3>
                                    <span className="text-xs text-gray-600 font-medium">
                                        Arsip (tidak dapat dibeli)
                                    </span>
                                </div>

                                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                    {archivedProducts.map((product) => {
                                        const archiveLabel = {
                                            sold: 'Terjual',
                                            bartered: 'Dibarter',
                                            donated: 'Didonasikan',
                                            transferred: 'Dialihkan ke Mitra',
                                            dialihkan_ke_mitra: 'Dialihkan ke Mitra',
                                            timeout_stage_3: 'Dialihkan ke Mitra',
                                            expired: 'Ditutup (Waktu Habis)',
                                        }[product.status] || (product.quantity > 0 ? 'Sedang Dipesan / Habis' : 'Habis');

                                        return (
                                            <Link
                                                key={product.id}
                                                href={`/products/${product.id}`}
                                                className="bg-gray-50 rounded-2xl border border-gray-200 overflow-hidden hover:border-gray-300 transition flex flex-col justify-between group"
                                            >
                                                <div className="aspect-[4/3] bg-gray-100 relative overflow-hidden">
                                                    <ProductImage
                                                        src={product.photo}
                                                        alt={product.title || 'Foto Produk'}
                                                        aspect="aspect-[4/3]"
                                                        className="w-full h-full object-cover opacity-75 grayscale-[25%]"
                                                    />
                                                    <div className="absolute top-2 left-2">
                                                        <span className="px-2 py-0.5 bg-stone-900 text-white rounded-lg text-[10px] font-bold shadow-xs">
                                                            {archiveLabel}
                                                        </span>
                                                    </div>
                                                </div>

                                                <div className="p-3.5 flex flex-col flex-1 justify-between">
                                                    <div>
                                                        <h4 className="text-sm font-bold text-gray-800 line-clamp-1">
                                                            {product.title}
                                                        </h4>
                                                        <p className="text-[11px] text-gray-600 mt-1">
                                                            Status: {archiveLabel}
                                                        </p>
                                                    </div>
                                                    <div className="mt-3 pt-2 border-t border-gray-200/80 flex items-center justify-between text-[11px] font-semibold text-gray-700">
                                                        <span>Lihat arsip</span>
                                                        <ChevronRight size={13} aria-hidden="true" />
                                                    </div>
                                                </div>
                                            </Link>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Tab 2: Reviews */}
                {activeTab === 'reviews' && (
                    <div className="space-y-6">
                        {/* Rating Breakdown Card */}
                        <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-xs">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                                {/* Left: Average Rating */}
                                <div className="text-center md:border-r md:border-gray-100 md:pr-6">
                                    <div className="text-5xl font-black text-gray-900">
                                        {ratings.average > 0 ? ratings.average.toFixed(1) : '0.0'}
                                    </div>
                                    <div className="flex items-center justify-center gap-1 text-amber-400 my-2">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <Star
                                                key={star}
                                                size={18}
                                                className={star <= Math.round(ratings.average) ? 'fill-amber-400 text-amber-400' : 'text-gray-200'}
                                            />
                                        ))}
                                    </div>
                                    <p className="text-xs text-gray-500 font-medium">
                                        Berdasarkan {ratings.count} ulasan transaksi warga
                                    </p>
                                </div>

                                {/* Right: Star Distribution */}
                                <div className="md:col-span-2 space-y-2">
                                    {[5, 4, 3, 2, 1].map((star) => {
                                        const count = ratings.distribution[star] || 0;
                                        const pct = ratings.count > 0 ? Math.round((count / ratings.count) * 100) : 0;
                                        return (
                                            <div key={star} className="flex items-center gap-3 text-xs">
                                                <div className="flex items-center gap-1 w-12 text-gray-600 font-semibold shrink-0">
                                                    <span>{star}</span>
                                                    <Star size={12} className="fill-amber-400 text-amber-400" />
                                                </div>
                                                <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                                                    <div
                                                        className="h-full bg-amber-400 rounded-full transition-all duration-500"
                                                        style={{ width: `${pct}%` }}
                                                    />
                                                </div>
                                                <span className="w-10 text-right text-gray-600 font-medium">{count}</span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        {/* Review List */}
                        {reviews.length > 0 ? (
                            <div className="space-y-3">
                                {reviews.map((rev) => (
                                    <div
                                        key={rev.id}
                                        className="bg-white rounded-2xl border border-gray-200 p-5 shadow-2xs space-y-3 hover:border-gray-300 transition"
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <UserAvatar
                                                    src={rev.reviewer?.profile_photo}
                                                    name={rev.reviewer?.name || 'Warga'}
                                                    sizeClass="w-10 h-10"
                                                    textClass="text-sm"
                                                    className="border border-gray-200"
                                                />
                                                <div>
                                                    <p className="text-xs font-bold text-gray-900">{rev.reviewer?.name}</p>
                                                    <p className="text-[11px] text-gray-600">{rev.created_at}</p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-1" aria-label={`Penilaian ${rev.rating} dari 5 bintang`}>
                                                {[1, 2, 3, 4, 5].map((star) => (
                                                    <Star
                                                        key={star}
                                                        size={14}
                                                        aria-hidden="true"
                                                        className={star <= rev.rating ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}
                                                    />
                                                ))}
                                            </div>
                                        </div>

                                        {rev.comment && (
                                            <p className="text-xs text-gray-700 leading-relaxed bg-gray-50 p-3 rounded-xl border border-gray-200/70">
                                                "{rev.comment}"
                                            </p>
                                        )}

                                        {rev.product_title && (
                                            <p className="text-[11px] text-gray-600 flex items-center gap-1">
                                                <Package size={12} className="text-gray-500" aria-hidden="true" />
                                                <span>Produk terkait: </span>
                                                <span className="font-semibold text-gray-800">{rev.product_title}</span>
                                            </p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-16 bg-white rounded-3xl border border-gray-100 p-8 shadow-xs">
                                <div className="w-14 h-14 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-400 mx-auto mb-3">
                                    <Star size={28} />
                                </div>
                                <h3 className="text-sm font-bold text-gray-800">Belum Ada Ulasan</h3>
                                <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
                                    Ulasan akan muncul di sini setelah transaksi selesai dan diberikan penilaian oleh pembeli atau penerima barter.
                                </p>
                            </div>
                        )}
                    </div>
                )}

                {/* Tab 3: Badges & Impact */}
                {activeTab === 'badges' && (
                    <div className="space-y-6">
                        {/* Ringkasan Kontribusi */}
                        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <Award size={18} className="text-emerald-600" />
                                        <h3 className="font-bold text-gray-900 text-base">
                                            Status: {impactStats?.level_title || 'Warga Peduli'}
                                        </h3>
                                    </div>
                                    <p className="text-xs text-gray-500 mt-1">
                                        Catatan gotong royong {seller.name} dalam mencegah makanan terbuang di lingkungan desa.
                                    </p>
                                </div>

                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 pt-4 border-t border-gray-100 text-center">
                                <div className="p-3 bg-gray-50 rounded-xl">
                                    <p className="text-base font-bold text-gray-900">{weightKg} kg</p>
                                    <p className="text-[11px] text-gray-500">Pangan Terselamatkan</p>
                                </div>
                                <div className="p-3 bg-gray-50 rounded-xl">
                                    <p className="text-base font-bold text-gray-900">{stats.totalBarter || 0}</p>
                                    <p className="text-[11px] text-gray-500">Barter Sukses</p>
                                </div>
                                <div className="p-3 bg-gray-50 rounded-xl">
                                    <p className="text-base font-bold text-gray-900">{stats.totalDonation || 0}</p>
                                    <p className="text-[11px] text-gray-500">Donasi Disalurkan</p>
                                </div>
                                <div className="p-3 bg-gray-50 rounded-xl">
                                    <p className="text-base font-bold text-gray-900">{totalBadgesUnlocked} / {badges.length}</p>
                                    <p className="text-[11px] text-gray-500">Lencana Terbuka</p>
                                </div>
                            </div>
                        </div>

                        {/* Badges Showcase Grid */}
                        <div className="space-y-4">
                            <h4 className="text-sm font-bold text-gray-900">
                                Lencana Pencapaian ({totalBadgesUnlocked}/{badges.length} Terbuka)
                            </h4>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                {badges.map((badge) => {
                                    return (
                                        <div
                                            key={badge.id}
                                            className={`p-4 rounded-xl border transition flex items-start gap-3.5 ${badge.unlocked
                                                    ? 'bg-white border-emerald-200 shadow-2xs'
                                                    : 'bg-gray-50/70 border-gray-200 opacity-60'
                                                }`}
                                        >
                                            <div
                                                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${badge.unlocked
                                                        ? 'bg-emerald-100 text-emerald-700'
                                                        : 'bg-gray-200 text-gray-400'
                                                    }`}
                                            >
                                                {badge.id === 'pioneer' && <Leaf size={20} />}
                                                {badge.id === 'first_rescue' && <Award size={20} />}
                                                {badge.id === 'food_hero' && <Sparkles size={20} />}
                                                {badge.id === 'circular_knight' && <ShieldCheck size={20} />}
                                                {badge.id === 'barter_master' && <RefreshCw size={20} />}
                                                {badge.id === 'generous_donor' && <Heart size={20} />}
                                                {badge.id === 'active_seller' && <ShoppingBag size={20} />}
                                            </div>

                                            <div className="flex-1 space-y-1">
                                                <div className="flex items-center justify-between">
                                                    <h5 className="text-xs font-bold text-gray-900">{badge.title}</h5>
                                                    <span
                                                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${badge.unlocked
                                                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                                : 'bg-gray-100 text-gray-500'
                                                            }`}
                                                    >
                                                        {badge.unlocked ? 'Terbuka' : 'Terkunci'}
                                                    </span>
                                                </div>
                                                <p className="text-[11px] text-gray-600 leading-relaxed">
                                                    {badge.description}
                                                </p>
                                                <div className="pt-1 flex items-center justify-between text-[10px] text-gray-600">
                                                    <span>Progres: {badge.progress}</span>
                                                    {badge.unlocked_at && <span>{badge.unlocked_at}</span>}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </NavbarLayout>
    );
}