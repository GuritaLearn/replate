import { useState, useMemo } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import { Head, useForm, router } from '@inertiajs/react';
import { Search, Plus, X, MapPin, Handshake, CheckCircle2, PauseCircle } from 'lucide-react';

const typeLabels = {
    peternak: 'Peternak',
    kompos: 'Kompos',
    maggot: 'Maggot BSF',
    umkm: 'UMKM',
};

const typeBadgeStyles = {
    peternak: 'bg-amber-50 text-amber-800 border-amber-200',
    kompos: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    maggot: 'bg-violet-50 text-violet-800 border-violet-200',
    umkm: 'bg-blue-50 text-blue-800 border-blue-200',
};

export default function Partners({ partners = [], banyuwangiRegions = {} }) {
    const [showForm, setShowForm] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [typeFilter, setTypeFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'active' | 'inactive'

    const { data, setData, post, processing, errors, reset } = useForm({
        name: '', email: '', password: '', whatsapp_number: '',
        desa: '', kecamatan: '', partner_type: 'peternak', capacity_description: '',
    });

    function handleSubmit(e) {
        e.preventDefault();
        post('/admin/partners', { onSuccess: () => { reset(); setShowForm(false); } });
    }

    const activeCount = useMemo(
        () => partners.filter((p) => p.partner_profile?.is_active).length,
        [partners]
    );

    const filteredPartners = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return partners.filter((p) => {
            const pType = p.partner_profile?.partner_type || '';
            const isActive = Boolean(p.partner_profile?.is_active);
            if (typeFilter !== 'all' && pType !== typeFilter) return false;
            if (statusFilter === 'active' && !isActive) return false;
            if (statusFilter === 'inactive' && isActive) return false;
            if (!q) return true;
            const name = (p.name || '').toLowerCase();
            const desa = (p.desa || '').toLowerCase();
            const kec = (p.kecamatan || '').toLowerCase();
            const cap = (p.partner_profile?.capacity_description || '').toLowerCase();
            return name.includes(q) || desa.includes(q) || kec.includes(q) || cap.includes(q);
        });
    }, [partners, searchQuery, typeFilter, statusFilter]);

    return (
        <AppLayout>
            <Head title="Kelola Partner | Admin" />
            <div className="max-w-5xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-widest text-emerald-800 mb-1">Admin BUMDes</p>
                        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">Kelola Mitra Pengolah</h1>
                        <p className="text-sm text-gray-600 mt-1">
                            {activeCount} mitra aktif dari {partners.length} total mitra terdaftar di desa.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => setShowForm(!showForm)}
                        className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-700 text-white text-sm font-bold rounded-xl hover:bg-emerald-800 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 self-start sm:self-auto"
                    >
                        {showForm ? <><X size={16} aria-hidden="true" /> Tutup Form</> : <><Plus size={16} aria-hidden="true" /> Tambah Mitra</>}
                    </button>
                </div>

                {/* Add Partner Form */}
                {showForm && (
                    <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 space-y-4 shadow-2xs">
                        <h2 className="text-base font-bold text-gray-900">Daftarkan Mitra Pengolah Baru</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            <div>
                                <label htmlFor="partner-name" className="block text-sm font-semibold text-gray-800 mb-1">Nama Mitra *</label>
                                <input id="partner-name" type="text" value={data.name} onChange={e => setData('name', e.target.value)} className="w-full min-h-[44px] border border-gray-300 rounded-xl px-3 py-2 text-sm text-gray-900 focus:outline-none focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700" />
                                {errors.name && <p className="text-red-700 text-xs mt-1 font-medium">{errors.name}</p>}
                            </div>
                            <div>
                                <label htmlFor="partner-email" className="block text-sm font-semibold text-gray-800 mb-1">Email *</label>
                                <input id="partner-email" type="email" value={data.email} onChange={e => setData('email', e.target.value)} className="w-full min-h-[44px] border border-gray-300 rounded-xl px-3 py-2 text-sm text-gray-900 focus:outline-none focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700" />
                                {errors.email && <p className="text-red-700 text-xs mt-1 font-medium">{errors.email}</p>}
                            </div>
                            <div>
                                <label htmlFor="partner-password" className="block text-sm font-semibold text-gray-800 mb-1">Password *</label>
                                <input id="partner-password" type="password" value={data.password} onChange={e => setData('password', e.target.value)} className="w-full min-h-[44px] border border-gray-300 rounded-xl px-3 py-2 text-sm text-gray-900 focus:outline-none focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700" />
                                {errors.password && <p className="text-red-700 text-xs mt-1 font-medium">{errors.password}</p>}
                            </div>
                            <div>
                                <label htmlFor="partner-whatsapp" className="block text-sm font-semibold text-gray-800 mb-1">WhatsApp</label>
                                <input id="partner-whatsapp" type="text" value={data.whatsapp_number} onChange={e => setData('whatsapp_number', e.target.value)} className="w-full min-h-[44px] border border-gray-300 rounded-xl px-3 py-2 text-sm text-gray-900 focus:outline-none focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700" />
                            </div>
                            <div>
                                <label htmlFor="partner-kecamatan" className="block text-sm font-semibold text-gray-800 mb-1">Kecamatan</label>
                                <select
                                    id="partner-kecamatan"
                                    value={data.kecamatan}
                                    onChange={e => setData(prev => ({ ...prev, kecamatan: e.target.value, desa: '' }))}
                                    className="w-full min-h-[44px] border border-gray-300 rounded-xl px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700"
                                >
                                    <option value="">Pilih kecamatan</option>
                                    {Object.keys(banyuwangiRegions).map(kecamatan => (
                                        <option key={kecamatan} value={kecamatan}>{kecamatan}</option>
                                    ))}
                                </select>
                                {errors.kecamatan && <p className="text-red-700 text-xs mt-1 font-medium">{errors.kecamatan}</p>}
                            </div>
                            <div>
                                <label htmlFor="partner-desa" className="block text-sm font-semibold text-gray-800 mb-1">Desa / Kelurahan</label>
                                <select
                                    id="partner-desa"
                                    value={data.desa}
                                    onChange={e => setData('desa', e.target.value)}
                                    disabled={!data.kecamatan}
                                    className="w-full min-h-[44px] border border-gray-300 rounded-xl px-3 py-2 text-sm text-gray-900 bg-white disabled:bg-gray-100 disabled:text-gray-600 focus:outline-none focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700"
                                >
                                    <option value="">Pilih desa atau kelurahan</option>
                                    {(banyuwangiRegions[data.kecamatan] || []).map(desa => (
                                        <option key={desa} value={desa}>{desa}</option>
                                    ))}
                                </select>
                                {errors.desa && <p className="text-red-700 text-xs mt-1 font-medium">{errors.desa}</p>}
                            </div>
                            <div>
                                <label htmlFor="partner-type" className="block text-sm font-semibold text-gray-800 mb-1">Jenis mitra *</label>
                                <select id="partner-type" value={data.partner_type} onChange={e => setData('partner_type', e.target.value)} className="w-full min-h-[44px] border border-gray-300 rounded-xl px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700">
                                    <option value="peternak">Peternak</option>
                                    <option value="kompos">Kompos</option>
                                    <option value="maggot">Maggot BSF</option>
                                    <option value="umkm">UMKM</option>
                                </select>
                            </div>
                            <div>
                                <label htmlFor="partner-capacity" className="block text-sm font-semibold text-gray-800 mb-1">Kapasitas</label>
                                <input id="partner-capacity" type="text" value={data.capacity_description} onChange={e => setData('capacity_description', e.target.value)} className="w-full min-h-[44px] border border-gray-300 rounded-xl px-3 py-2 text-sm text-gray-900 focus:outline-none focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700" placeholder="Misal: maks 50 kg/hari" />
                            </div>
                        </div>
                        <button type="submit" disabled={processing} className="min-h-[44px] px-6 py-2.5 bg-emerald-700 text-white text-sm font-bold rounded-xl hover:bg-emerald-800 disabled:opacity-50 transition cursor-pointer">
                            {processing ? 'Menyimpan...' : 'Simpan Mitra'}
                        </button>
                    </form>
                )}

                {/* Search & Filters */}
                <div className="bg-white rounded-2xl border border-gray-200 p-4 space-y-3 shadow-2xs">
                    <div className="flex flex-col sm:flex-row gap-3">
                        <div className="relative flex-1">
                            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" aria-hidden="true" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Cari nama mitra, desa, atau kapasitas..."
                                aria-label="Cari mitra pengolah"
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

                        <div className="inline-flex rounded-xl border border-gray-200 bg-gray-50 p-1 self-start sm:self-auto" role="group" aria-label="Filter status aktif mitra">
                            {[
                                { id: 'all', label: 'Semua' },
                                { id: 'active', label: 'Aktif' },
                                { id: 'inactive', label: 'Nonaktif' },
                            ].map((st) => (
                                <button
                                    key={st.id}
                                    type="button"
                                    onClick={() => setStatusFilter(st.id)}
                                    className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                                        statusFilter === st.id ? 'bg-gray-900 text-white' : 'text-gray-700 hover:bg-white'
                                    }`}
                                >
                                    {st.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-bold text-gray-600 mr-1">Kategori Mitra:</span>
                        {[
                            { id: 'all', label: 'Semua' },
                            { id: 'peternak', label: 'Peternak' },
                            { id: 'kompos', label: 'Kompos' },
                            { id: 'maggot', label: 'Maggot BSF' },
                            { id: 'umkm', label: 'UMKM' },
                        ].map((t) => (
                            <button
                                key={t.id}
                                type="button"
                                onClick={() => setTypeFilter(t.id)}
                                className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                                    typeFilter === t.id
                                        ? 'bg-emerald-700 text-white border-emerald-700'
                                        : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                                }`}
                            >
                                {t.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Partner List */}
                {filteredPartners.length > 0 ? (
                    <div className="space-y-3">
                        {filteredPartners.map((p) => {
                            const pType = p.partner_profile?.partner_type;
                            const isActive = Boolean(p.partner_profile?.is_active);
                            return (
                                <div key={p.id} className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
                                    <div className="space-y-1.5 min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <p className="font-bold text-base text-gray-900">{p.name}</p>
                                            {pType && (
                                                <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-lg border ${typeBadgeStyles[pType] || 'bg-gray-100 text-gray-800 border-gray-200'}`}>
                                                    {typeLabels[pType] || pType}
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-600">
                                            {p.desa && (
                                                <span className="inline-flex items-center gap-1">
                                                    <MapPin size={12} aria-hidden="true" />
                                                    Desa {p.desa}{p.kecamatan ? `, ${p.kecamatan}` : ''}
                                                </span>
                                            )}
                                            {p.partner_profile?.capacity_description && (
                                                <span className="inline-flex items-center gap-1 font-medium text-gray-700">
                                                    <Handshake size={12} aria-hidden="true" />
                                                    {p.partner_profile.capacity_description}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => router.patch(`/admin/partners/${p.partner_profile?.id}/toggle`)}
                                        className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl border transition cursor-pointer self-start sm:self-auto ${
                                            isActive
                                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                                                : 'bg-gray-100 text-gray-700 border-gray-200 hover:bg-gray-200'
                                        }`}
                                    >
                                        {isActive ? <CheckCircle2 size={14} aria-hidden="true" /> : <PauseCircle size={14} aria-hidden="true" />}
                                        {isActive ? 'Aktif' : 'Nonaktif'}
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="text-center py-12 px-4 bg-white rounded-2xl border border-gray-200">
                        <p className="text-sm font-bold text-gray-700">
                            {partners.length > 0 ? 'Tidak ada mitra yang cocok dengan filter.' : 'Belum ada mitra pengolah terdaftar.'}
                        </p>
                        {(searchQuery || typeFilter !== 'all' || statusFilter !== 'all') && (
                            <button
                                type="button"
                                onClick={() => {
                                    setSearchQuery('');
                                    setTypeFilter('all');
                                    setStatusFilter('all');
                                }}
                                className="mt-3 min-h-[40px] px-4 py-2 bg-emerald-700 text-white text-xs font-bold rounded-xl hover:bg-emerald-800 transition cursor-pointer"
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
