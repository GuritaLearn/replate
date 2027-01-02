import { useState, useMemo } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import { Head, router } from '@inertiajs/react';
import {
    Search, ChevronUp, ChevronDown, ChevronsUpDown,
    Users as UsersIcon, ShieldCheck, Handshake, UserX, UserCheck,
    X, AlertTriangle, Coins,
} from 'lucide-react';

const ROLE_META = {
    user:            { label: 'Warga',          color: 'bg-green-100 text-green-800 border-green-200' },
    verified_seller: { label: 'Penjual Olahan', color: 'bg-violet-100 text-violet-800 border-violet-200' },
    partner:         { label: 'Mitra Pengolah', color: 'bg-sky-100 text-sky-800 border-sky-200' },
};

const SORT_OPTIONS = [
    { value: 'created_at_desc',   sort: 'created_at',   direction: 'desc', label: 'Pendaftaran: Terbaru' },
    { value: 'created_at_asc',    sort: 'created_at',   direction: 'asc',  label: 'Pendaftaran: Terlama' },
    { value: 'name_asc',          sort: 'name',         direction: 'asc',  label: 'Nama (A - Z)' },
    { value: 'name_desc',         sort: 'name',         direction: 'desc', label: 'Nama (Z - A)' },
    { value: 'points_desc',       sort: 'points',       direction: 'desc', label: 'RePoin: Tertinggi' },
    { value: 'points_asc',        sort: 'points',       direction: 'asc',  label: 'RePoin: Terendah' },
    { value: 'report_count_desc', sort: 'report_count', direction: 'desc', label: 'Laporan: Terbanyak' },
];

function SortButton({ column, current, direction, onSort }) {
    const active = current === column;
    return (
        <span className="inline-flex items-center gap-1">
            {active ? (
                direction === 'asc'
                    ? <ChevronUp size={13} className="text-emerald-700" aria-hidden="true" />
                    : <ChevronDown size={13} className="text-emerald-700" aria-hidden="true" />
            ) : (
                <ChevronsUpDown size={13} className="text-gray-500" aria-hidden="true" />
            )}
        </span>
    );
}

function RoleTab({ label, icon: Icon, count, active, onClick }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`min-h-[44px] flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition border cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 ${
                active
                    ? 'bg-gray-900 text-white border-gray-900'
                    : 'bg-white text-gray-700 border-gray-200 hover:border-gray-300 hover:bg-gray-50'
            }`}
        >
            <Icon size={14} aria-hidden="true" />
            {label}
            <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold tabular-nums ${
                active ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-700'
            }`}>
                {count}
            </span>
        </button>
    );
}

export default function Users({ users = [], filters = {}, roleCounts = {} }) {
    const [search, setSearch] = useState(filters.search || '');

    const activeRole      = filters.role      || '';
    const activeStatus    = filters.status    || '';
    const activeSort      = filters.sort      || 'created_at';
    const activeDirection = filters.direction || (activeSort === 'name' ? 'asc' : 'desc');

    const visibleUsers = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return users;
        return users.filter((u) => {
            const name = (u.name || '').toLowerCase();
            const email = (u.email || '').toLowerCase();
            const desa = (u.desa || '').toLowerCase();
            return name.includes(q) || email.includes(q) || desa.includes(q);
        });
    }, [users, search]);

    function navigate(overrides) {
        const params = {
            role:      activeRole,
            status:    activeStatus,
            sort:      activeSort,
            direction: activeDirection,
            search:    search,
            ...overrides,
        };
        Object.keys(params).forEach((k) => !params[k] && delete params[k]);
        router.get('/admin/users', params, { preserveState: true, preserveScroll: true });
    }

    function handleSearch(e) {
        e.preventDefault();
        navigate({ search });
    }

    function handleSort(column) {
        let newDir;
        if (activeSort === column) {
            newDir = activeDirection === 'asc' ? 'desc' : 'asc';
        } else {
            newDir = column === 'name' ? 'asc' : 'desc';
        }
        navigate({ sort: column, direction: newDir });
    }

    function handleSelectSort(e) {
        const selected = SORT_OPTIONS.find((o) => o.value === e.target.value);
        if (selected) {
            navigate({ sort: selected.sort, direction: selected.direction });
        }
    }

    function clearFilters() {
        setSearch('');
        router.get('/admin/users', {}, { preserveState: true });
    }

    const currentSortValue = `${activeSort}_${activeDirection}`;
    const hasActiveFilters = activeRole || activeStatus || filters.search || search || (filters.sort && filters.sort !== 'created_at') || (filters.direction && filters.direction !== 'desc');

    return (
        <AppLayout>
            <Head title="Kelola Pengguna | Admin" />

            <div className="max-w-6xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-widest text-emerald-800 mb-1">Admin BUMDes</p>
                        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">Kelola Pengguna</h1>
                        <p className="text-sm text-gray-600 mt-1">
                            Menampilkan {visibleUsers.length} pengguna dari {roleCounts.all ?? users.length} total terdaftar
                        </p>
                    </div>
                </div>

                {/* Role tabs */}
                <div className="flex flex-wrap gap-2">
                    <RoleTab
                        label="Semua"
                        icon={UsersIcon}
                        count={roleCounts.all ?? 0}
                        active={!activeRole}
                        onClick={() => navigate({ role: '' })}
                    />
                    <RoleTab
                        label="Warga"
                        icon={UsersIcon}
                        count={roleCounts.user ?? 0}
                        active={activeRole === 'user'}
                        onClick={() => navigate({ role: 'user' })}
                    />
                    <RoleTab
                        label="Penjual Olahan"
                        icon={ShieldCheck}
                        count={roleCounts.verified_seller ?? 0}
                        active={activeRole === 'verified_seller'}
                        onClick={() => navigate({ role: 'verified_seller' })}
                    />
                    <RoleTab
                        label="Mitra Pengolah"
                        icon={Handshake}
                        count={roleCounts.partner ?? 0}
                        active={activeRole === 'partner'}
                        onClick={() => navigate({ role: 'partner' })}
                    />
                </div>

                {/* Toolbar: search + sort + status */}
                <div className="bg-white rounded-2xl border border-gray-200 p-4 flex flex-col lg:flex-row lg:items-center gap-3 shadow-2xs">
                    <form onSubmit={handleSearch} className="flex gap-2 flex-1">
                        <div className="relative flex-1">
                            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" aria-hidden="true" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari nama, email, atau desa..."
                                aria-label="Cari pengguna"
                                className="w-full min-h-[44px] pl-9 pr-9 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700 placeholder-gray-500"
                            />
                            {search && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearch('');
                                        if (filters.search) navigate({ search: '' });
                                    }}
                                    aria-label="Hapus kata pencarian"
                                    className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[32px] min-h-[32px] flex items-center justify-center text-gray-600 hover:text-gray-900 cursor-pointer"
                                >
                                    <X size={14} aria-hidden="true" />
                                </button>
                            )}
                        </div>
                        <button
                            type="submit"
                            className="min-h-[44px] px-4 py-2 bg-emerald-700 text-white text-sm font-bold rounded-xl hover:bg-emerald-800 transition cursor-pointer"
                        >
                            Cari
                        </button>
                    </form>

                    <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-gray-600 whitespace-nowrap">Status:</span>
                        {[
                            { value: '',          label: 'Semua' },
                            { value: 'active',    label: 'Aktif' },
                            { value: 'suspended', label: 'Ditangguhkan' },
                        ].map((s) => (
                            <button
                                key={s.value}
                                type="button"
                                onClick={() => navigate({ status: s.value })}
                                className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                                    activeStatus === s.value
                                        ? 'bg-gray-900 text-white border-gray-900'
                                        : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-gray-300'
                                }`}
                            >
                                {s.label}
                            </button>
                        ))}
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-gray-600 whitespace-nowrap">Urutkan:</span>
                        <select
                            value={currentSortValue}
                            onChange={handleSelectSort}
                            aria-label="Urutkan pengguna"
                            className="min-h-[40px] text-xs font-semibold border border-gray-200 rounded-xl px-2.5 py-2 text-gray-800 focus:outline-none focus:border-emerald-700 bg-white cursor-pointer"
                        >
                            {SORT_OPTIONS.map((o) => (
                                <option key={o.value} value={o.value}>{o.label}</option>
                            ))}
                        </select>
                    </div>

                    {hasActiveFilters && (
                        <button
                            type="button"
                            onClick={clearFilters}
                            className="min-h-[40px] flex items-center justify-center gap-1 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-50 border border-red-200 rounded-xl transition whitespace-nowrap cursor-pointer"
                        >
                            <X size={13} aria-hidden="true" /> Reset
                        </button>
                    )}
                </div>

                {/* Desktop Table + Mobile Cards */}
                <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-hidden">
                    <div className="hidden md:grid grid-cols-[1.2fr_1.4fr_auto_auto_auto_auto] gap-4 items-center px-5 py-3 bg-gray-50 border-b border-gray-200">
                        <button
                            type="button"
                            onClick={() => handleSort('name')}
                            className={`text-[11px] font-bold uppercase tracking-widest text-left flex items-center gap-1 cursor-pointer ${activeSort === 'name' ? 'text-emerald-800' : 'text-gray-600'}`}
                        >
                            Pengguna <SortButton column="name" current={activeSort} direction={activeDirection} />
                        </button>
                        <span className="text-[11px] font-bold uppercase tracking-widest text-gray-600">Email</span>
                        <span className="text-[11px] font-bold uppercase tracking-widest text-gray-600">Peran</span>
                        <button
                            type="button"
                            onClick={() => handleSort('points')}
                            className={`text-[11px] font-bold uppercase tracking-widest flex items-center gap-1 cursor-pointer ${activeSort === 'points' ? 'text-emerald-800' : 'text-gray-600'}`}
                        >
                            RePoin <SortButton column="points" current={activeSort} direction={activeDirection} />
                        </button>
                        <button
                            type="button"
                            onClick={() => handleSort('report_count')}
                            className={`text-[11px] font-bold uppercase tracking-widest flex items-center gap-1 cursor-pointer ${activeSort === 'report_count' ? 'text-emerald-800' : 'text-gray-600'}`}
                        >
                            Laporan <SortButton column="report_count" current={activeSort} direction={activeDirection} />
                        </button>
                        <span className="text-[11px] font-bold uppercase tracking-widest text-gray-600 text-right">Aksi</span>
                    </div>

                    {visibleUsers.length > 0 ? (
                        <div className="divide-y divide-gray-100">
                            {visibleUsers.map((u) => {
                                const role    = ROLE_META[u.role?.value ?? u.role] ?? ROLE_META.user;
                                const reports = u.report_count ?? 0;
                                const hue     = u.name ? ((u.name.charCodeAt(0) * 37) % 360) : 200;

                                return (
                                    <div key={u.id} className={u.is_blacklisted ? 'opacity-70 bg-red-50/20' : ''}>
                                        {/* Desktop row */}
                                        <div className="hidden md:grid grid-cols-[1.2fr_1.4fr_auto_auto_auto_auto] gap-4 items-center px-5 py-3.5 hover:bg-gray-50 transition">
                                            <div className="flex items-center gap-3 min-w-0">
                                                <div
                                                    className="w-9 h-9 rounded-full flex items-center justify-center font-extrabold text-xs flex-shrink-0"
                                                    style={{ background: `hsl(${hue},50%,88%)`, color: `hsl(${hue},55%,28%)` }}
                                                >
                                                    {u.name?.charAt(0).toUpperCase()}
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="text-sm font-bold text-gray-900 truncate flex items-center gap-1.5">
                                                        {u.name}
                                                        {u.is_blacklisted && (
                                                            <span className="text-[10px] font-bold bg-red-100 text-red-800 border border-red-200 px-1.5 py-0.5 rounded">Ditangguhkan</span>
                                                        )}
                                                    </p>
                                                    <p className="text-xs text-gray-600 truncate">{u.desa || '-'}</p>
                                                </div>
                                            </div>

                                            <p className="text-xs text-gray-700 truncate">{u.email}</p>

                                            <span className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border whitespace-nowrap ${role.color}`}>
                                                {role.label}
                                            </span>

                                            <div className="flex items-center gap-1 justify-end">
                                                <Coins size={13} className="text-amber-700" aria-hidden="true" />
                                                <span className="text-xs font-bold text-amber-800 tabular-nums">{u.points ?? 0}</span>
                                            </div>

                                            <div className="flex items-center gap-1 justify-end">
                                                {reports > 0 ? (
                                                    <span className="flex items-center gap-1 text-xs font-bold text-red-700">
                                                        <AlertTriangle size={12} aria-hidden="true" /> {reports}x
                                                    </span>
                                                ) : (
                                                    <span className="text-xs text-gray-600">-</span>
                                                )}
                                            </div>

                                            <div className="flex justify-end">
                                                <button
                                                    type="button"
                                                    onClick={() => router.patch(`/admin/users/${u.id}/toggle-blacklist`)}
                                                    className={`min-h-[38px] flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl transition border cursor-pointer ${
                                                        u.is_blacklisted
                                                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                                                            : 'bg-red-50 text-red-800 border-red-200 hover:bg-red-100'
                                                    }`}
                                                >
                                                    {u.is_blacklisted
                                                        ? <><UserCheck size={13} aria-hidden="true" /> Aktifkan</>
                                                        : <><UserX size={13} aria-hidden="true" /> Tangguhkan</>
                                                    }
                                                </button>
                                            </div>
                                        </div>

                                        {/* Mobile card */}
                                        <div className="md:hidden p-4 space-y-3">
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="flex items-center gap-2.5 min-w-0">
                                                    <div
                                                        className="w-9 h-9 rounded-full flex items-center justify-center font-extrabold text-xs flex-shrink-0"
                                                        style={{ background: `hsl(${hue},50%,88%)`, color: `hsl(${hue},55%,28%)` }}
                                                    >
                                                        {u.name?.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="text-sm font-bold text-gray-900 truncate">{u.name}</p>
                                                        <p className="text-xs text-gray-600 truncate">{u.email}</p>
                                                    </div>
                                                </div>
                                                <span className={`text-[11px] font-bold px-2 py-0.5 rounded-lg border shrink-0 ${role.color}`}>
                                                    {role.label}
                                                </span>
                                            </div>
                                            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                                                <div className="flex items-center gap-3 text-gray-700">
                                                    <span>{u.desa || 'Desa -'}</span>
                                                    <span className="font-bold text-amber-800">{u.points ?? 0} RePoin</span>
                                                    {reports > 0 && <span className="font-bold text-red-700">{reports} laporan</span>}
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => router.patch(`/admin/users/${u.id}/toggle-blacklist`)}
                                                    className={`min-h-[40px] flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl border ${
                                                        u.is_blacklisted
                                                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                                            : 'bg-red-50 text-red-800 border-red-200'
                                                    }`}
                                                >
                                                    {u.is_blacklisted ? 'Aktifkan' : 'Tangguhkan'}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="py-16 text-center px-4">
                            <UsersIcon size={36} className="mx-auto text-gray-400 mb-3" aria-hidden="true" />
                            <p className="text-sm font-bold text-gray-700">Tidak ada pengguna ditemukan</p>
                            <p className="text-xs text-gray-600 mt-1">Coba ubah filter atau kata kunci pencarian.</p>
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
