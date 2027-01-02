import AppLayout from '@/Layouts/AppLayout';
import { Head } from '@inertiajs/react';
import { useState, useMemo } from 'react';
import {
    Coins,
    TrendingUp,
    TrendingDown,
    Award,
    Trophy,
    Lock,
    ShieldCheck,
    Leaf,
    ShoppingBag,
    Users,
    Search,
    Mail,
    MapPin,
    RefreshCw,
    Heart,
    Medal,
    Utensils,
    ChefHat,
    Recycle
} from 'lucide-react';
import ShareableImpactCard from '@/Components/ShareableImpactCard';
import { usePage } from '@inertiajs/react';

function getBadgeIcon(iconName, unlocked) {
    const colorClass = unlocked ? 'text-emerald-700' : 'text-gray-500';
    switch (iconName) {
        case 'leaf':
            return <Leaf className={colorClass} size={22} />;
        case 'medal_bronze':
            return <Medal className={unlocked ? 'text-amber-700' : 'text-gray-500'} size={22} />;
        case 'medal_silver':
            return <Medal className={unlocked ? 'text-slate-600' : 'text-gray-500'} size={22} />;
        case 'medal_gold':
            return <Trophy className={unlocked ? 'text-amber-700' : 'text-gray-500'} size={22} />;
        case 'refresh_cw':
            return <RefreshCw className={colorClass} size={22} />;
        case 'heart':
            return <Heart className={unlocked ? 'text-rose-600' : 'text-gray-500'} size={22} />;
        case 'shopping_bag':
            return <ShoppingBag className={colorClass} size={22} />;
        default:
            return <Award className={colorClass} size={22} />;
    }
}

const TYPE_CONFIG = {
    earned_sell:    { label: 'Penjualan Pangan',  color: 'text-green-700 bg-green-50' },
    earned_barter:  { label: 'Barter Selesai',    color: 'text-purple-700 bg-purple-50' },
    earned_donate:  { label: 'Donasi Pangan',     color: 'text-blue-700 bg-blue-50' },
    earned_partner: { label: 'Alih Fungsi Mitra', color: 'text-amber-700 bg-amber-50' },
    earned_upload:  { label: 'Upload Produk',     color: 'text-green-700 bg-green-50' },
    redeemed:       { label: 'Penukaran Hadiah',  color: 'text-red-700 bg-red-50' },
};

const ROLE_LABELS = {
    admin: 'Admin BUMDes',
    verified_seller: 'Penjual Terverifikasi',
    partner: 'Mitra Pengolah',
    user: 'Warga / Pengguna',
};

function timeAgo(dateString) {
    const seconds = Math.floor((new Date() - new Date(dateString)) / 1000);
    if (seconds < 60) return 'Baru saja';
    if (seconds < 3600) return `${Math.floor(seconds / 60)} menit lalu`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} jam lalu`;
    return `${Math.floor(seconds / 86400)} hari lalu`;
}

export default function Index({
    points = 0,
    history = [],
    badges = [],
    totalUnlocked = 0,
    totalBadges = 0,
    userStats,
    userRank = '-',
    allUsers = [],
}) {
    const { auth } = usePage().props;
    const currentUser = auth?.user;

    const [tab, setTab] = useState('points'); // 'points' | 'badges' | 'directory'
    const [historySearch, setHistorySearch] = useState('');
    const [historyType, setHistoryType] = useState('all');
    const [badgeFilter, setBadgeFilter] = useState('all'); // 'all' | 'unlocked' | 'locked'
    const [searchUserQuery, setSearchUserQuery] = useState('');

    const filteredHistory = useMemo(() => {
        const q = historySearch.trim().toLowerCase();
        return (history || []).filter((h) => {
            if (historyType !== 'all' && h.type !== historyType) return false;
            if (!q) return true;
            const desc = (h.description || '').toLowerCase();
            const label = (TYPE_CONFIG[h.type]?.label || h.type || '').toLowerCase();
            return desc.includes(q) || label.includes(q);
        });
    }, [history, historySearch, historyType]);

    const filteredBadges = useMemo(() => {
        if (badgeFilter === 'unlocked') return badges.filter((b) => b.unlocked);
        if (badgeFilter === 'locked') return badges.filter((b) => !b.unlocked);
        return badges;
    }, [badges, badgeFilter]);

    const filteredUsers = useMemo(() => {
        if (!searchUserQuery.trim()) return allUsers;
        const q = searchUserQuery.toLowerCase();
        return allUsers.filter(u =>
            (u.name && u.name.toLowerCase().includes(q)) ||
            (u.email && u.email.toLowerCase().includes(q)) ||
            (u.desa && u.desa.toLowerCase().includes(q))
        );
    }, [allUsers, searchUserQuery]);

    const totalCommunityPoints = useMemo(() => {
        return allUsers.reduce((sum, u) => sum + (Number(u.points) || 0), 0);
    }, [allUsers]);

    return (
        <AppLayout>
            <Head title="RePoin & Lencana | Replate" />

            <div className="max-w-4xl mx-auto space-y-5">
                {/* Top Page Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-200">
                    <div>
                        <h1 className="text-xl font-bold text-gray-900">RePoin &amp; Lencana Reputasi Warga</h1>
                        <p className="text-xs text-gray-600 mt-0.5">
                            Skor apresiasi dan kepercayaan komunitas berdasarkan rekam jejak penyelamatan pangan desa
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <ShareableImpactCard
                            user={currentUser}
                            userStats={userStats}
                            badges={badges}
                            rank={userRank}
                            points={points}
                        />
                    </div>
                </div>

                {/* Tab Navigation */}
                <div role="tablist" aria-label="Menu RePoin" className="flex border-b border-gray-200 overflow-x-auto no-scrollbar gap-1">
                    <button
                        type="button"
                        role="tab"
                        aria-selected={tab === 'points'}
                        onClick={() => setTab('points')}
                        className={`min-h-[44px] pb-3 px-3.5 text-xs font-semibold transition border-b-2 whitespace-nowrap flex items-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 ${
                            tab === 'points'
                                ? 'border-emerald-700 text-emerald-800'
                                : 'border-transparent text-gray-600 hover:text-gray-900'
                        }`}
                    >
                        <Coins size={15} aria-hidden="true" />
                        Skor &amp; Riwayat
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={tab === 'badges'}
                        onClick={() => setTab('badges')}
                        className={`min-h-[44px] pb-3 px-3.5 text-xs font-semibold transition border-b-2 whitespace-nowrap flex items-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 ${
                            tab === 'badges'
                                ? 'border-emerald-700 text-emerald-800'
                                : 'border-transparent text-gray-600 hover:text-gray-900'
                        }`}
                    >
                        <Award size={15} aria-hidden="true" />
                        Lencana ({totalUnlocked}/{totalBadges})
                    </button>
                    {currentUser?.role === 'admin' && (
                        <button
                            type="button"
                            role="tab"
                            aria-selected={tab === 'directory'}
                            onClick={() => setTab('directory')}
                            className={`min-h-[44px] pb-3 px-3.5 text-xs font-semibold transition border-b-2 whitespace-nowrap flex items-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 ${
                                tab === 'directory'
                                    ? 'border-emerald-700 text-emerald-800'
                                    : 'border-transparent text-gray-600 hover:text-gray-900'
                            }`}
                        >
                            <Users size={15} aria-hidden="true" />
                            Rekap RePoin Warga ({allUsers.length})
                        </button>
                    )}
                </div>

                {/* TAB 1: Skor & Riwayat */}
                {tab === 'points' && (
                    <div className="space-y-5">
                        {/* Member Card Digital Warga */}
                        {currentUser && (
                            <div className="bg-emerald-900 rounded-2xl p-5 sm:p-6 text-white border border-emerald-800 relative overflow-hidden">
                                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
                                    <div className="flex items-start gap-4">
                                        <div className="w-14 h-14 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-white font-black text-2xl shrink-0">
                                            {currentUser.name?.charAt(0).toUpperCase() || 'U'}
                                        </div>
                                        <div className="space-y-1">
                                            <div>
                                                <h2 className="text-lg font-bold tracking-tight">{currentUser.name}</h2>
                                            </div>
                                            <p className="text-xs text-emerald-100/90 flex items-center gap-1 flex-wrap">
                                                <Mail size={12} /> {currentUser.email}
                                                {currentUser.desa && (
                                                    <>
                                                        <span className="text-emerald-400/50">•</span>
                                                        <MapPin size={12} /> Desa {currentUser.desa}
                                                    </>
                                                )}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Level & Saldo Poin Highlight */}
                                    <div className="flex items-center gap-3 bg-black/25 p-3 rounded-xl border border-white/15 self-start md:self-auto">
                                        <div className="border-r border-white/15 pr-3 text-right">
                                            <p className="text-[10px] uppercase tracking-wider text-emerald-200 font-semibold">Level Reputasi</p>
                                            <p className="text-sm font-bold text-white mt-0.5">
                                                {userStats?.level_title || 'Warga Peduli'}
                                            </p>
                                        </div>
                                        <div className="pl-1 text-right">
                                            <p className="text-[10px] uppercase tracking-wider text-amber-200 font-semibold">Total RePoin</p>
                                            <p className="text-xl font-black text-amber-300 leading-tight">{points} <span className="text-xs font-normal text-white/80">Poin</span></p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Fungsi Reputasi Komunitas */}
                        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-start gap-3">
                            <ShieldCheck className="text-emerald-700 shrink-0 mt-0.5" size={18} />
                            <div className="text-xs text-emerald-950 leading-relaxed space-y-1">
                                <p>
                                    <strong>Fungsi RePoin &amp; Lencana:</strong> RePoin adalah skor reputasi dan apresiasi komunitas (tidak ditukar barang atau uang tunai).
                                </p>
                                <p className="text-emerald-800">
                                    Skor RePoin, Level, dan Ulasan Anda tampil di setiap kartu produk dan halaman profil penjual agar calon pembeli maupun penerima donasi lebih percaya bertransaksi dengan Anda.
                                </p>
                            </div>
                        </div>

                        {/* Balance Stats & How Points Work */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-2xs">
                                <span className="text-xs font-semibold uppercase tracking-wider text-gray-600">Total Pangan Diselamatkan</span>
                                <p className="text-2xl font-bold text-gray-900 mt-1">{userStats?.weight_saved_kg ?? 0} <span className="text-xs font-normal text-gray-600">kg</span></p>
                                <p className="text-[11px] text-emerald-800 font-medium mt-1 flex items-center gap-1">
                                    <Leaf size={11} className="text-emerald-700" aria-hidden="true" /> Mencegah limbah organik ke TPA
                                </p>
                            </div>

                            <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-2xs">
                                <span className="text-xs font-semibold uppercase tracking-wider text-gray-600">Peringkat Warga Desa</span>
                                <p className="text-2xl font-bold text-gray-900 mt-1">#{userRank}</p>
                                <p className="text-[11px] text-gray-600 mt-1">Level: <strong className="text-emerald-800">{userStats?.level_title || 'Warga Peduli'}</strong></p>
                            </div>

                            <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-2xs">
                                <span className="text-xs font-semibold uppercase tracking-wider text-gray-600">Koleksi Lencana</span>
                                <p className="text-2xl font-bold text-gray-900 mt-1">{totalUnlocked} / {totalBadges}</p>
                                <p className="text-[11px] text-amber-800 font-medium mt-1 flex items-center gap-1">
                                    <Award size={11} className="text-amber-700" aria-hidden="true" /> Selesaikan transaksi untuk membuka lencana
                                </p>
                            </div>
                        </div>

                        {/* Nilai Konversi / Petunjuk Perolehan */}
                        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-2xs">
                            <div className="flex items-center justify-between mb-3">
                                <h2 className="text-xs font-bold uppercase tracking-wider text-gray-700">Tabel Perolehan Poin per Kilogram</h2>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                                <div className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-100 space-y-1">
                                    <div className="flex items-center gap-1.5 text-emerald-900 font-medium">
                                        <Utensils size={14} className="text-emerald-700" aria-hidden="true" />
                                        <span>Makanan Layak Konsumsi</span>
                                    </div>
                                    <p className="text-base font-bold text-emerald-800">3 RePoin / kg</p>
                                    <span className="text-[10px] text-gray-600 block">Sisa katering, hidangan warung, kue siap makan</span>
                                </div>
                                <div className="p-3 bg-amber-50/60 rounded-xl border border-amber-100 space-y-1">
                                    <div className="flex items-center gap-1.5 text-amber-900 font-medium">
                                        <ChefHat size={14} className="text-amber-700" aria-hidden="true" />
                                        <span>Bahan Perlu Diolah</span>
                                    </div>
                                    <p className="text-base font-bold text-amber-800">2 RePoin / kg</p>
                                    <span className="text-[10px] text-gray-600 block">Sayuran layu, buah terlalu matang, ampas tahu bersih</span>
                                </div>
                                <div className="p-3 bg-orange-50/60 rounded-xl border border-orange-100 space-y-1">
                                    <div className="flex items-center gap-1.5 text-orange-900 font-medium">
                                        <Recycle size={14} className="text-orange-700" aria-hidden="true" />
                                        <span>Bahan Pakan &amp; Kompos</span>
                                    </div>
                                    <p className="text-base font-bold text-orange-800">1 RePoin / kg</p>
                                    <span className="text-[10px] text-gray-600 block">Kulit buah, sisa makanan basah, sisa panen</span>
                                </div>
                            </div>
                        </div>

                        {/* Riwayat Mutasi Poin */}
                        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-2xs space-y-4">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <h2 className="text-sm font-bold text-gray-900">Riwayat Transaksi Poin Anda</h2>
                                {history && history.length > 0 && (
                                    <div className="flex flex-wrap gap-1.5">
                                        {[
                                            { id: 'all', label: 'Semua' },
                                            { id: 'earned_sell', label: 'Penjualan' },
                                            { id: 'earned_barter', label: 'Barter' },
                                            { id: 'earned_donate', label: 'Donasi' },
                                            { id: 'earned_partner', label: 'Mitra' },
                                        ].map((f) => (
                                            <button
                                                key={f.id}
                                                type="button"
                                                onClick={() => setHistoryType(f.id)}
                                                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition ${
                                                    historyType === f.id
                                                        ? 'bg-emerald-800 text-white border-emerald-800'
                                                        : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                                                }`}
                                            >
                                                {f.label}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {history && history.length > 0 && (
                                <div className="relative">
                                    <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" aria-hidden="true" />
                                    <input
                                        type="text"
                                        value={historySearch}
                                        onChange={(e) => setHistorySearch(e.target.value)}
                                        aria-label="Cari riwayat RePoin"
                                        placeholder="Cari nama produk atau keterangan riwayat..."
                                        className="w-full min-h-[40px] pl-9 pr-4 py-2 border border-gray-300 rounded-xl text-xs text-gray-900 placeholder-gray-500 focus:outline-none focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700"
                                    />
                                </div>
                            )}

                            {filteredHistory.length > 0 ? (
                                <div className="divide-y divide-gray-100">
                                    {filteredHistory.map((h) => {
                                        const isPositive = h.amount > 0;
                                        const typeInfo = TYPE_CONFIG[h.type] ?? { label: h.type, color: 'text-gray-700 bg-gray-100' };
                                        return (
                                            <div key={h.id} className="py-3 flex items-center justify-between gap-3">
                                                <div className="flex items-center gap-3 min-w-0">
                                                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${isPositive ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                                                        {isPositive ? <TrendingUp size={16} aria-hidden="true" /> : <TrendingDown size={16} aria-hidden="true" />}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <div className="flex items-center gap-2 flex-wrap">
                                                            <p className="text-xs font-semibold text-gray-900 truncate">{h.description || typeInfo.label}</p>
                                                            <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${typeInfo.color}`}>
                                                                {typeInfo.label}
                                                            </span>
                                                        </div>
                                                        <p className="text-[11px] text-gray-600 mt-0.5">{timeAgo(h.created_at)}</p>
                                                    </div>
                                                </div>
                                                <div className="text-right shrink-0">
                                                    <span className={`text-sm font-bold ${isPositive ? 'text-emerald-800' : 'text-red-700'}`}>
                                                        {isPositive ? `+${h.amount}` : h.amount}
                                                    </span>
                                                    <span className="text-[10px] text-gray-600 block">Poin</span>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <p className="text-xs text-gray-600 text-center py-6">
                                    {history && history.length > 0
                                        ? 'Tidak ada riwayat poin yang sesuai dengan filter.'
                                        : 'Belum ada riwayat perolehan poin. Mulai salurkan pangan berlebih atau lakukan transaksi!'}
                                </p>
                            )}
                        </div>
                    </div>
                )}

                {/* TAB 2: Lencana Prestasi */}
                {tab === 'badges' && (
                    <div className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-xs text-gray-600 font-medium">
                                Menampilkan {filteredBadges.length} dari {badges.length} lencana
                            </p>
                            <div className="flex gap-1.5">
                                {[
                                    { id: 'all', label: 'Semua' },
                                    { id: 'unlocked', label: `Terbuka (${totalUnlocked})` },
                                    { id: 'locked', label: `Terkunci (${Math.max(0, totalBadges - totalUnlocked)})` },
                                ].map((opt) => (
                                    <button
                                        key={opt.id}
                                        type="button"
                                        onClick={() => setBadgeFilter(opt.id)}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                                            badgeFilter === opt.id
                                                ? 'bg-emerald-800 text-white border-emerald-800'
                                                : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                                        }`}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {filteredBadges.length > 0 ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                                {filteredBadges.map((b) => (
                                    <div
                                        key={b.id}
                                        className={`p-4 rounded-xl border transition ${
                                            b.unlocked
                                                ? 'bg-white border-emerald-200 shadow-2xs'
                                                : 'bg-gray-50/80 border-gray-200'
                                        }`}
                                    >
                                        <div className="flex items-start gap-3">
                                            <div className={`w-11 h-11 rounded-xl border flex items-center justify-center flex-shrink-0 ${
                                                b.unlocked ? 'bg-emerald-50 border-emerald-100' : 'bg-gray-100 border-gray-200'
                                            }`}>
                                                {getBadgeIcon(b.icon, b.unlocked)}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center justify-between gap-1">
                                                    <h3 className="text-xs font-bold text-gray-900 truncate">{b.title}</h3>
                                                    {b.unlocked ? (
                                                        <span className="text-[10px] font-semibold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                                                            Terbuka
                                                        </span>
                                                    ) : (
                                                        <span className="text-[10px] font-semibold text-gray-600 flex items-center gap-0.5">
                                                            <Lock size={10} aria-hidden="true" /> Kunci
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-xs text-gray-600 mt-1 leading-relaxed">{b.description}</p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-xs text-gray-600 text-center py-8 bg-white rounded-xl border border-gray-200">
                                Tidak ada lencana pada kategori filter ini.
                            </p>
                        )}
                    </div>
                )}

                {/* TAB 3: Rekap RePoin Warga (Admin Only) */}
                {tab === 'directory' && currentUser?.role === 'admin' && (
                    <div className="space-y-4">
                        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-2xs space-y-4">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div>
                                    <h2 className="text-sm font-bold text-gray-900">Rekap Skor RePoin &amp; Reputasi Warga</h2>
                                    <p className="text-xs text-gray-600 mt-0.5">
                                        Daftar akun warga beserta perolehan poin kontribusi penyelamatan pangan desa.
                                    </p>
                                </div>
                                <div className="flex items-center gap-2 text-xs text-gray-700 bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-200">
                                    <Coins size={14} className="text-amber-700" />
                                    <span>Total Akumulasi: <strong>{totalCommunityPoints} RePoin</strong></span>
                                </div>
                            </div>

                            {/* Search bar */}
                            <div className="relative">
                                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" aria-hidden="true" />
                                <input
                                    type="text"
                                    value={searchUserQuery}
                                    onChange={e => setSearchUserQuery(e.target.value)}
                                    placeholder="Cari berdasarkan nama, email, atau desa..."
                                    className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500"
                                />
                            </div>

                            {/* User Table / Cards */}
                            {filteredUsers.length > 0 ? (
                                <div className="divide-y divide-gray-100 overflow-x-auto">
                                    <table className="w-full text-left text-xs">
                                        <thead>
                                            <tr className="text-gray-500 uppercase text-[10px] tracking-wider border-b border-gray-100">
                                                <th className="py-2.5 px-2">Warga / Pengguna</th>
                                                <th className="py-2.5 px-2">Peran</th>
                                                <th className="py-2.5 px-2">Wilayah</th>
                                                <th className="py-2.5 px-2 text-right">Skor RePoin</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-50">
                                            {filteredUsers.map((u) => (
                                                <tr key={u.id} className="hover:bg-gray-50/80 transition">
                                                    <td className="py-3 px-2">
                                                        <div className="flex items-center gap-2.5">
                                                            <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-xs flex-shrink-0">
                                                                {u.name.charAt(0).toUpperCase()}
                                                            </div>
                                                            <div className="min-w-0">
                                                                <p className="font-semibold text-gray-900 truncate">{u.name}</p>
                                                                <p className="text-[11px] text-gray-500 truncate">{u.email}</p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="py-3 px-2 whitespace-nowrap">
                                                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-gray-100 text-gray-700">
                                                            {ROLE_LABELS[u.role] || u.role}
                                                        </span>
                                                    </td>
                                                    <td className="py-3 px-2 whitespace-nowrap text-gray-600">
                                                        {u.desa ? `Desa ${u.desa}` : '-'}
                                                    </td>
                                                    <td className="py-3 px-2 text-right whitespace-nowrap font-bold text-amber-700">
                                                        {u.points} <span className="text-[10px] text-gray-500 font-normal">Poin</span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <p className="text-xs text-gray-500 text-center py-8">
                                    Tidak ada warga yang sesuai dengan pencarian '{searchUserQuery}'.
                                </p>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}