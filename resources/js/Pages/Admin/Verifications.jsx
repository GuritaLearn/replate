import { useState, useMemo, useEffect } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import { Head, router } from '@inertiajs/react';
import {
    CheckCircle, XCircle, Clock, FileText,
    ExternalLink, MapPin, Calendar,
    ShieldCheck, AlertCircle, X, ZoomIn, Search,
} from 'lucide-react';

const DOC_LABELS = {
    pirt:     { label: 'Izin PIRT',            color: 'bg-blue-100 text-blue-800 border-blue-200' },
    bpom:     { label: 'Sertifikat BPOM',      color: 'bg-purple-100 text-purple-800 border-purple-200' },
    halal:    { label: 'Sertifikat Halal MUI', color: 'bg-green-100 text-green-800 border-green-200' },
    nib:      { label: 'NIB (OSS)',            color: 'bg-amber-100 text-amber-800 border-amber-200' },
    lainnya:  { label: 'Dokumen Lain',         color: 'bg-gray-100 text-gray-700 border-gray-200' },
};

const STATUS_META = {
    pending:  { label: 'Menunggu Review', icon: Clock,       color: 'bg-amber-100 text-amber-900 border-amber-200' },
    approved: { label: 'Disetujui',       icon: CheckCircle, color: 'bg-green-100 text-green-800 border-green-200' },
    rejected: { label: 'Ditolak',         icon: XCircle,     color: 'bg-red-100 text-red-800 border-red-200' },
};

const REJECT_TEMPLATES = [
    'Foto dokumen tidak terbaca / buram.',
    'Dokumen yang diunggah tidak sesuai dengan tipe yang dipilih.',
    'Izin PIRT/dokumen sudah kadaluwarsa.',
    'Foto tempat produksi tidak memenuhi standar kebersihan.',
    'Informasi pada dokumen tidak sesuai dengan profil akun.',
];

function timeAgo(dateStr) {
    const diff = Math.floor((Date.now() - new Date(dateStr)) / 1000);
    if (diff < 60)   return `${diff} detik lalu`;
    if (diff < 3600) return `${Math.floor(diff / 60)} menit lalu`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} jam lalu`;
    return `${Math.floor(diff / 86400)} hari lalu`;
}

function StatusTab({ status, label, count, active, onClick }) {
    const meta = STATUS_META[status] ?? {};
    const Icon = meta.icon ?? Clock;
    return (
        <button
            type="button"
            onClick={onClick}
            className={`min-h-[44px] flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition border cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 ${
                active
                    ? status === 'pending'  ? 'bg-amber-700 text-white border-amber-700'
                    : status === 'approved' ? 'bg-emerald-700 text-white border-emerald-700'
                    : status === 'rejected' ? 'bg-red-700 text-white border-red-700'
                    :                         'bg-gray-900 text-white border-gray-900'
                    : 'bg-white text-gray-700 border-gray-200 hover:border-gray-300 hover:bg-gray-50'
            }`}
        >
            <Icon size={14} aria-hidden="true" />
            {label}
            <span className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold tabular-nums ${
                active ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-700'
            }`}>
                {count}
            </span>
        </button>
    );
}

function PhotoTile({ src, label, alt }) {
    const [lightbox, setLightbox] = useState(false);
    const url = `/storage/${src}`;

    useEffect(() => {
        if (!lightbox) return;
        const onKeyDown = (e) => {
            if (e.key === 'Escape') setLightbox(false);
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [lightbox]);

    return (
        <>
            <div className="flex flex-col gap-1.5">
                <span className="text-[10px] font-bold uppercase tracking-widest text-gray-600">{label}</span>
                <button
                    type="button"
                    onClick={() => setLightbox(true)}
                    aria-label={`Perbesar ${label}`}
                    className="relative w-36 h-36 rounded-xl overflow-hidden border border-gray-200 bg-gray-100 group hover:border-emerald-600 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
                >
                    <img
                        src={url}
                        alt={alt}
                        onError={(e) => { e.currentTarget.src = '/image/image default.jpg'; }}
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 flex items-center justify-center transition">
                        <ZoomIn size={22} className="text-white opacity-0 group-hover:opacity-100 transition" aria-hidden="true" />
                    </div>
                </button>
                <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-800 hover:underline"
                >
                    <ExternalLink size={11} aria-hidden="true" /> Buka di tab baru
                </a>
            </div>

            {lightbox && (
                <div
                    className="fixed inset-0 z-[200] bg-black/85 flex items-center justify-center p-4"
                    onClick={() => setLightbox(false)}
                >
                    <button
                        type="button"
                        onClick={() => setLightbox(false)}
                        aria-label="Tutup pratinjau gambar"
                        className="absolute top-4 right-4 min-w-[44px] min-h-[44px] flex items-center justify-center text-white bg-black/40 hover:bg-black/60 rounded-xl cursor-pointer"
                    >
                        <X size={24} aria-hidden="true" />
                    </button>
                    <img
                        src={url}
                        alt={alt}
                        className="max-w-full max-h-[90vh] rounded-xl object-contain shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    />
                </div>
            )}
        </>
    );
}

function RejectModal({ verificationId, onClose }) {
    const [notes, setNotes] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        const onKeyDown = (e) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [onClose]);

    function handleTemplate(t) {
        setNotes((prev) => prev ? `${prev} ${t}` : t);
    }

    function handleSubmit() {
        if (!notes.trim()) return;
        setSubmitting(true);
        router.patch(`/admin/verifications/${verificationId}/reject`, { admin_notes: notes }, {
            onFinish: () => { setSubmitting(false); onClose(); },
        });
    }

    return (
        <div className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-4" onClick={onClose}>
            <div
                className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-center gap-3 mb-5">
                    <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
                        <XCircle size={20} className="text-red-700" aria-hidden="true" />
                    </div>
                    <div>
                        <h3 className="text-base font-extrabold text-gray-900">Tolak Pengajuan</h3>
                        <p className="text-xs text-gray-600">Alasan akan dikirimkan ke pemohon via notifikasi</p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup modal penolakan"
                        className="ml-auto min-w-[40px] min-h-[40px] flex items-center justify-center text-gray-600 hover:text-gray-900 rounded-lg cursor-pointer"
                    >
                        <X size={18} aria-hidden="true" />
                    </button>
                </div>

                <div className="mb-3">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-gray-600 mb-2">Alasan umum (klik untuk menambah)</p>
                    <div className="flex flex-wrap gap-1.5">
                        {REJECT_TEMPLATES.map((t) => (
                            <button
                                key={t}
                                type="button"
                                onClick={() => handleTemplate(t)}
                                className="text-[11px] font-medium bg-gray-100 hover:bg-gray-200 text-gray-800 px-2.5 py-1.5 rounded-lg transition text-left cursor-pointer"
                            >
                                {t}
                            </button>
                        ))}
                    </div>
                </div>

                <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Tulis catatan detail untuk pemohon..."
                    aria-label="Catatan penolakan verifikasi"
                    rows={3}
                    className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm text-gray-900 placeholder-gray-500 focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 resize-none mb-4"
                />

                <div className="flex gap-2.5">
                    <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={!notes.trim() || submitting}
                        className="flex-1 min-h-[44px] py-2.5 bg-red-700 text-white text-sm font-bold rounded-xl hover:bg-red-800 disabled:opacity-50 disabled:cursor-not-allowed transition cursor-pointer"
                    >
                        {submitting ? 'Menolak...' : 'Tolak Pengajuan'}
                    </button>
                    <button
                        type="button"
                        onClick={onClose}
                        className="min-h-[44px] px-5 py-2.5 bg-gray-100 text-gray-800 text-sm font-bold rounded-xl hover:bg-gray-200 transition cursor-pointer"
                    >
                        Batal
                    </button>
                </div>
            </div>
        </div>
    );
}

function VerificationCard({ v, onReject }) {
    const status = STATUS_META[v.status?.value ?? v.status] ?? STATUS_META.pending;
    const StatusIcon = status.icon;
    const docType = DOC_LABELS[v.document_type?.value ?? v.document_type] ?? DOC_LABELS.lainnya;
    const isPending = (v.status?.value ?? v.status) === 'pending';
    const isRejected = (v.status?.value ?? v.status) === 'rejected';

    return (
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-2xs">
            <div className="px-6 py-4 flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 bg-gray-50">
                <div className="flex items-center gap-3">
                    <div
                        className="w-10 h-10 rounded-full flex items-center justify-center font-extrabold text-sm flex-shrink-0"
                        style={{
                            background: `hsl(${(v.user?.name?.charCodeAt(0) ?? 0) * 37 % 360},50%,88%)`,
                            color: `hsl(${(v.user?.name?.charCodeAt(0) ?? 0) * 37 % 360},55%,28%)`,
                        }}
                    >
                        {v.user?.name?.charAt(0).toUpperCase() ?? '?'}
                    </div>
                    <div>
                        <p className="text-sm font-extrabold text-gray-900">{v.user?.name}</p>
                        <p className="text-xs text-gray-600">{v.user?.email}</p>
                    </div>
                </div>

                <span className={`flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg border ${status.color}`}>
                    <StatusIcon size={12} aria-hidden="true" />
                    {status.label}
                </span>
            </div>

            <div className="px-6 py-5 space-y-5">
                <div className="flex flex-wrap gap-3">
                    <div className="flex items-center gap-1.5 text-xs text-gray-700">
                        <FileText size={13} className="text-gray-600" aria-hidden="true" />
                        <span className={`font-bold px-2 py-0.5 rounded-md border text-[11px] ${docType.color}`}>{docType.label}</span>
                    </div>
                    {v.user?.desa && (
                        <div className="flex items-center gap-1 text-xs text-gray-700">
                            <MapPin size={12} className="text-gray-600" aria-hidden="true" />
                            {v.user.desa}{v.user.kecamatan ? `, ${v.user.kecamatan}` : ''}
                        </div>
                    )}
                    <div className="flex items-center gap-1 text-xs text-gray-600">
                        <Calendar size={12} className="text-gray-600" aria-hidden="true" />
                        Diajukan {timeAgo(v.created_at)}
                    </div>
                </div>

                <div className="flex flex-wrap gap-5">
                    {v.document_photo && (
                        <PhotoTile src={v.document_photo} label="Dokumen Izin" alt="Dokumen izin usaha" />
                    )}
                    {v.production_photo && (
                        <PhotoTile src={v.production_photo} label="Foto Tempat Produksi" alt="Foto tempat produksi" />
                    )}
                </div>

                {isRejected && v.admin_notes && (
                    <div className="flex gap-2.5 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                        <AlertCircle size={15} className="text-red-700 flex-shrink-0 mt-0.5" aria-hidden="true" />
                        <div>
                            <p className="text-[11px] font-bold uppercase tracking-wider text-red-700 mb-0.5">Alasan Penolakan</p>
                            <p className="text-sm text-red-900">{v.admin_notes}</p>
                        </div>
                    </div>
                )}

                {isPending && (
                    <div className="flex flex-wrap gap-3 pt-1">
                        <button
                            type="button"
                            onClick={() => router.patch(`/admin/verifications/${v.id}/approve`)}
                            className="min-h-[44px] flex items-center gap-2 px-5 py-2.5 bg-emerald-700 text-white text-sm font-bold rounded-xl hover:bg-emerald-800 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
                        >
                            <CheckCircle size={16} aria-hidden="true" /> Setujui
                        </button>
                        <button
                            type="button"
                            onClick={() => onReject(v.id)}
                            className="min-h-[44px] flex items-center gap-2 px-5 py-2.5 bg-red-50 text-red-800 border border-red-200 text-sm font-bold rounded-xl hover:bg-red-100 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700"
                        >
                            <XCircle size={16} aria-hidden="true" /> Tolak
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

export default function Verifications({ verifications = [], statusCounts = {}, filters = {} }) {
    const [rejectTarget, setRejectTarget] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [docFilter, setDocFilter] = useState('all');
    const activeStatus = filters.status || 'pending';

    function navigate(status) {
        router.get('/admin/verifications', { status }, { preserveState: true, preserveScroll: true });
    }

    const filteredVerifications = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return verifications.filter((v) => {
            const docType = v.document_type?.value ?? v.document_type ?? 'lainnya';
            if (docFilter !== 'all' && docType !== docFilter) return false;
            if (!q) return true;
            const name = (v.user?.name || '').toLowerCase();
            const email = (v.user?.email || '').toLowerCase();
            const desa = (v.user?.desa || '').toLowerCase();
            return name.includes(q) || email.includes(q) || desa.includes(q);
        });
    }, [verifications, searchQuery, docFilter]);

    return (
        <AppLayout>
            <Head title="Verifikasi Penjual | Admin" />

            {rejectTarget && (
                <RejectModal
                    verificationId={rejectTarget}
                    onClose={() => setRejectTarget(null)}
                />
            )}

            <div className="max-w-4xl mx-auto space-y-6">
                <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-emerald-800 mb-1">Admin BUMDes</p>
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">Verifikasi Penjual Olahan</h1>
                    <p className="text-sm text-gray-600 mt-1">
                        Tinjau dan verifikasi pengajuan izin usaha warga sebelum mereka dapat menjual produk olahan.
                    </p>
                </div>

                {/* Status tabs */}
                <div className="flex flex-wrap gap-2">
                    {[
                        { key: 'pending',  label: 'Menunggu'  },
                        { key: 'approved', label: 'Disetujui' },
                        { key: 'rejected', label: 'Ditolak'   },
                        { key: 'all',      label: 'Semua'     },
                    ].map(({ key, label }) => (
                        <StatusTab
                            key={key}
                            status={key}
                            label={label}
                            count={statusCounts[key] ?? 0}
                            active={activeStatus === key}
                            onClick={() => navigate(key)}
                        />
                    ))}
                </div>

                {/* Client-side Search & Document Type Filter */}
                <div className="bg-white rounded-2xl border border-gray-200 p-4 space-y-3 shadow-2xs">
                    <div className="relative">
                        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" aria-hidden="true" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Cari nama pemohon, email, atau desa..."
                            aria-label="Cari pengajuan verifikasi"
                            className="w-full min-h-[44px] pl-10 pr-10 py-2 text-sm border border-gray-200 rounded-xl text-gray-900 placeholder-gray-500 focus:outline-none focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700"
                        />
                        {searchQuery && (
                            <button
                                type="button"
                                onClick={() => setSearchQuery('')}
                                aria-label="Hapus kata pencarian"
                                className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] flex items-center justify-center text-gray-600 hover:text-gray-900 cursor-pointer"
                            >
                                <X size={15} aria-hidden="true" />
                            </button>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-bold text-gray-600 mr-1">Dokumen:</span>
                        {[
                            { id: 'all', label: 'Semua' },
                            { id: 'pirt', label: 'Izin PIRT' },
                            { id: 'bpom', label: 'BPOM' },
                            { id: 'halal', label: 'Halal MUI' },
                            { id: 'nib', label: 'NIB' },
                            { id: 'lainnya', label: 'Lainnya' },
                        ].map((doc) => (
                            <button
                                key={doc.id}
                                type="button"
                                onClick={() => setDocFilter(doc.id)}
                                className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                                    docFilter === doc.id
                                        ? 'bg-emerald-700 text-white border-emerald-700'
                                        : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                                }`}
                            >
                                {doc.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* List */}
                {filteredVerifications.length > 0 ? (
                    <div className="space-y-4">
                        {filteredVerifications.map((v) => (
                            <VerificationCard
                                key={v.id}
                                v={v}
                                onReject={(id) => setRejectTarget(id)}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="bg-white rounded-2xl border border-gray-200 py-16 px-4 text-center">
                        <ShieldCheck size={38} className="mx-auto text-gray-400 mb-3" aria-hidden="true" />
                        <p className="text-sm font-bold text-gray-700">Tidak ada pengajuan di sini</p>
                        <p className="text-xs text-gray-600 mt-1">
                            {verifications.length > 0
                                ? 'Tidak ada pengajuan yang cocok dengan pencarian atau filter dokumen.'
                                : activeStatus === 'pending'
                                ? 'Semua pengajuan sudah diproses.'
                                : 'Ganti filter tab untuk melihat data lain.'}
                        </p>
                        {(searchQuery || docFilter !== 'all') && verifications.length > 0 && (
                            <button
                                type="button"
                                onClick={() => {
                                    setSearchQuery('');
                                    setDocFilter('all');
                                }}
                                className="mt-4 min-h-[44px] inline-flex items-center px-4 py-2 bg-emerald-700 text-white text-xs font-bold rounded-xl hover:bg-emerald-800 transition cursor-pointer"
                            >
                                Reset filter
                            </button>
                        )}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
