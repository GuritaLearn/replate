import { useState, useMemo } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import { Head, Link } from '@inertiajs/react';
import {
    PieChart, Pie, Cell, BarChart, Bar,
    XAxis, YAxis, Tooltip, ResponsiveContainer,
} from 'recharts';
import {
    AlertTriangle, Shield, Users, Package,
    TrendingUp, Leaf, Recycle, HeartHandshake,
    ArrowUpRight, ChevronRight, BarChart3, Table2,
} from 'lucide-react';

const PIE_COLORS = ['#047857', '#6d28d9', '#1d4ed8', '#b45309', '#be185d', '#0e7490'];
const BAR_COLOR  = '#047857';

function ChartTip({ active, payload }) {
    if (!active || !payload?.length) return null;
    return (
        <div className="bg-white border border-gray-200 rounded-xl px-3.5 py-2.5 shadow-lg text-xs font-semibold text-gray-800">
            {payload[0].name}: <span className="text-gray-900 font-extrabold">{payload[0].value}</span>
        </div>
    );
}

function ActionCard({ href, icon: Icon, label, sub, color }) {
    const palette = {
        amber:   'text-amber-700 bg-amber-50 border border-amber-200 group-hover:bg-amber-100',
        red:     'text-red-700 bg-red-50 border border-red-200 group-hover:bg-red-100',
        emerald: 'text-emerald-700 bg-emerald-50 border border-emerald-200 group-hover:bg-emerald-100',
        blue:    'text-blue-700 bg-blue-50 border border-blue-200 group-hover:bg-blue-100',
    };
    return (
        <Link
            href={href}
            className="group min-h-[72px] bg-white rounded-2xl border border-gray-200 p-4 sm:p-5 flex items-center gap-4 hover:border-gray-300 hover:shadow-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
        >
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 transition ${palette[color]}`}>
                <Icon size={20} aria-hidden="true" />
            </div>
            <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-gray-900 leading-tight">{label}</p>
                {sub && <p className="text-xs text-gray-600 mt-0.5">{sub}</p>}
            </div>
            <ChevronRight size={16} className="text-gray-500 group-hover:text-gray-800 transition flex-shrink-0" aria-hidden="true" />
        </Link>
    );
}

export default function Dashboard({ stats, villageImpactMetrics, transactionsByType = [], productsByStatus = [] }) {
    const [impactFocus, setImpactFocus] = useState('all'); // 'all' | 'direct' | 'partner'
    const [viewMode, setViewMode] = useState('charts'); // 'charts' | 'table'
    const [selectedTxnName, setSelectedTxnName] = useState(null);

    const impact = villageImpactMetrics || {
        totalVillageImpactKg: (stats.totalWeightSaved / 1000).toFixed(1),
        directSavedKg: (stats.totalWeightSaved / 1000).toFixed(1),
        partnerSavedKg: 0,
        directRatio: 100,
        partnerRatio: 0,
    };

    const totalTxns = useMemo(
        () => transactionsByType.reduce((sum, item) => sum + (Number(item.value) || 0), 0),
        [transactionsByType]
    );

    const totalProductCount = useMemo(
        () => productsByStatus.reduce((sum, item) => sum + (Number(item.value) || 0), 0),
        [productsByStatus]
    );

    const impactCards = [
        {
            id: 'direct',
            label: 'Penyelamatan Langsung',
            sub: 'Jual, Barter, dan Donasi',
            value: impact.directSavedKg,
            pct: impact.directRatio,
            valueColor: 'text-emerald-800',
            pctColor: 'text-emerald-800',
            bar: 'bg-emerald-700',
            total: false,
        },
        {
            id: 'partner',
            label: 'Alih Fungsi Mitra',
            sub: 'UMKM, Pakan, dan Kompos',
            value: impact.partnerSavedKg,
            pct: impact.partnerRatio,
            valueColor: 'text-amber-800',
            pctColor: 'text-amber-800',
            bar: 'bg-amber-700',
            total: false,
        },
        {
            id: 'all',
            label: 'Total Terselamatkan',
            sub: 'Dampak bersih desa',
            value: impact.totalVillageImpactKg,
            pct: 100,
            valueColor: 'text-gray-900',
            pctColor: 'text-gray-700',
            bar: 'bg-gray-700',
            total: true,
        },
    ];

    return (
        <AppLayout>
            <Head title="Admin BUMDes Dashboard" />

            <div className="max-w-6xl mx-auto space-y-7">

                {/* Page header */}
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-gray-200">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-widest text-emerald-800 mb-1">Admin BUMDes · Replate</p>
                        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">Dashboard Admin</h1>
                        <p className="text-sm text-gray-600 mt-1">
                            Pantau antrean verifikasi UMKM, laporan komunitas, transaksi, dan sirkularitas pangan desa.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <Link
                            href="/admin/transactions"
                            className="inline-flex min-h-[44px] items-center gap-1.5 px-4 py-2 text-xs font-bold text-gray-800 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
                        >
                            Rekap Transaksi
                            <ArrowUpRight size={14} aria-hidden="true" />
                        </Link>
                        <Link
                            href="/impact/report"
                            className="inline-flex min-h-[44px] items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
                        >
                            Laporan Dampak
                            <ArrowUpRight size={14} aria-hidden="true" />
                        </Link>
                    </div>
                </div>

                {/* Alert banners */}
                {(stats.pendingVerifications > 0 || stats.pendingReports > 0) && (
                    <div className="flex flex-col sm:flex-row gap-2.5">
                        {stats.pendingVerifications > 0 && (
                            <Link
                                href="/admin/verifications"
                                className="flex-1 min-h-[44px] flex items-center gap-2.5 px-4 py-3 bg-amber-50 border border-amber-200 rounded-xl text-sm font-semibold text-amber-900 hover:bg-amber-100 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700"
                            >
                                <Shield size={16} className="text-amber-700 flex-shrink-0" aria-hidden="true" />
                                <span>{stats.pendingVerifications} pengajuan verifikasi menunggu tinjauan</span>
                                <ArrowUpRight size={14} className="ml-auto text-amber-700 shrink-0" aria-hidden="true" />
                            </Link>
                        )}
                        {stats.pendingReports > 0 && (
                            <Link
                                href="/admin/reports"
                                className="flex-1 min-h-[44px] flex items-center gap-2.5 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm font-semibold text-red-900 hover:bg-red-100 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700"
                            >
                                <AlertTriangle size={16} className="text-red-700 flex-shrink-0" aria-hidden="true" />
                                <span>{stats.pendingReports} laporan produk menunggu moderasi</span>
                                <ArrowUpRight size={14} className="ml-auto text-red-700 shrink-0" aria-hidden="true" />
                            </Link>
                        )}
                    </div>
                )}

                {/* Stats row */}
                <div className="bg-white rounded-2xl border border-gray-200 divide-y sm:divide-y-0 sm:divide-x divide-gray-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 overflow-hidden shadow-2xs">
                    {[
                        { icon: Users,      label: 'Total pengguna',    value: stats.totalUsers,            unit: null, href: '/admin/users',        accent: '#1d4ed8' },
                        { icon: Package,    label: 'Produk aktif',      value: stats.activeProducts,        unit: null, href: '/marketplace',        accent: '#047857' },
                        { icon: TrendingUp, label: 'Transaksi selesai', value: stats.completedTransactions, unit: null, href: '/admin/transactions', accent: '#6d28d9' },
                        { icon: Leaf,       label: 'Dampak desa',       value: impact.totalVillageImpactKg, unit: 'kg', href: '/impact',             accent: '#b45309' },
                    ].map(({ icon: Icon, label, value, unit, href, accent }) => (
                        <Link
                            key={label}
                            href={href}
                            className="p-6 flex flex-col gap-3 hover:bg-gray-50 transition group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-700"
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-gray-600 uppercase tracking-wide">{label}</span>
                                <Icon size={16} style={{ color: accent }} className="opacity-80 group-hover:opacity-100 transition" aria-hidden="true" />
                            </div>
                            <div className="flex items-baseline gap-1.5">
                                <span className="text-3xl font-black text-gray-900 tabular-nums">{value}</span>
                                {unit && <span className="text-sm font-bold text-gray-600">{unit}</span>}
                            </div>
                        </Link>
                    ))}
                </div>

                {/* Village Impact */}
                <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-2xs">
                    <div className="px-6 sm:px-7 pt-6 pb-5 border-b border-gray-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div>
                            <div className="flex items-center gap-2 mb-1.5">
                                <Recycle size={16} className="text-emerald-700" aria-hidden="true" />
                                <span className="text-xs font-bold uppercase tracking-widest text-emerald-800">Metrik Dampak Desa</span>
                            </div>
                            <h2 className="text-lg font-extrabold text-gray-900">Sirkularitas Pangan Replate</h2>
                            <p className="text-xs text-gray-600 mt-0.5">Perbandingan berat penyelamatan konsumsi langsung dan alih fungsi mitra</p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <div className="inline-flex rounded-xl border border-gray-200 bg-gray-50 p-1" role="group" aria-label="Sorot jalur dampak">
                                {[
                                    { id: 'all', label: 'Semua' },
                                    { id: 'direct', label: 'Langsung' },
                                    { id: 'partner', label: 'Mitra' },
                                ].map((item) => (
                                    <button
                                        key={item.id}
                                        type="button"
                                        onClick={() => setImpactFocus(item.id)}
                                        className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 ${
                                            impactFocus === item.id
                                                ? 'bg-emerald-700 text-white shadow-2xs'
                                                : 'text-gray-700 hover:bg-white'
                                        }`}
                                    >
                                        {item.label}
                                    </button>
                                ))}
                            </div>
                            <Link
                                href="/impact"
                                className="inline-flex min-h-[44px] items-center gap-1 text-xs font-bold text-emerald-800 hover:text-emerald-900 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-3.5 py-2 rounded-xl transition shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
                            >
                                Lihat detail <ArrowUpRight size={13} aria-hidden="true" />
                            </Link>
                        </div>
                    </div>

                    {/* Combined comparison bar */}
                    <div className="px-6 sm:px-7 py-4 bg-stone-50/70 border-b border-gray-100">
                        <div className="flex items-center justify-between text-xs font-semibold text-gray-700 mb-2">
                            <span>Proporsi Penyaluran ({impact.totalVillageImpactKg} kg total)</span>
                            <span className="tabular-nums">
                                Langsung {impact.directRatio}% · Mitra {impact.partnerRatio}%
                            </span>
                        </div>
                        <div className="h-2.5 w-full rounded-full bg-gray-200 overflow-hidden flex">
                            <div
                                className="h-full bg-emerald-700 transition-all duration-300"
                                style={{ width: `${Math.min(impact.directRatio || 0, 100)}%` }}
                            />
                            <div
                                className="h-full bg-amber-600 transition-all duration-300"
                                style={{ width: `${Math.min(impact.partnerRatio || 0, 100)}%` }}
                            />
                        </div>
                    </div>

                    {/* 3 stat cells */}
                    <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-gray-100">
                        {impactCards.map(({ id, label, sub, value, pct, valueColor, pctColor, bar, total }) => {
                            const isDimmed = impactFocus !== 'all' && impactFocus !== id && !total;
                            const isFocused = impactFocus === id;
                            return (
                                <button
                                    key={label}
                                    type="button"
                                    onClick={() => setImpactFocus((prev) => (prev === id ? 'all' : id))}
                                    className={`text-left px-6 sm:px-7 py-6 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-700 ${
                                        isFocused
                                            ? 'bg-emerald-50/50'
                                            : total
                                            ? 'md:bg-gray-50/60 hover:bg-gray-100/70'
                                            : 'hover:bg-gray-50'
                                    } ${isDimmed ? 'opacity-50' : 'opacity-100'}`}
                                >
                                    <p className="text-[11px] font-bold uppercase tracking-widest text-gray-600 mb-0.5">{label}</p>
                                    <p className="text-xs text-gray-600 mb-4">{sub}</p>
                                    <p className={`text-3xl sm:text-4xl font-black tabular-nums leading-none ${valueColor}`}>
                                        {value}
                                        <span className="text-base font-bold ml-1 text-gray-600">kg</span>
                                    </p>
                                    <div className="mt-4 h-1.5 w-full rounded-full bg-gray-200 overflow-hidden">
                                        <div
                                            className={`h-full rounded-full ${bar} transition-all duration-300`}
                                            style={{ width: `${Math.min(pct, 100)}%` }}
                                        />
                                    </div>
                                    <p className={`mt-2 text-xs font-bold tabular-nums ${pctColor}`}>{pct}% dari total</p>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Charts / Table Section with React View Switcher */}
                <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                            <h2 className="text-base font-extrabold text-gray-900">Distribusi Transaksi &amp; Status Produk</h2>
                            <p className="text-xs text-gray-600">Pilih tampilan grafik visual atau tabel angka rinci</p>
                        </div>
                        <div className="inline-flex rounded-xl border border-gray-200 bg-white p-1 self-start sm:self-auto" role="group" aria-label="Mode tampilan analitik">
                            <button
                                type="button"
                                onClick={() => setViewMode('charts')}
                                className={`min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 ${
                                    viewMode === 'charts' ? 'bg-gray-900 text-white' : 'text-gray-700 hover:bg-gray-50'
                                }`}
                            >
                                <BarChart3 size={14} aria-hidden="true" />
                                Grafik
                            </button>
                            <button
                                type="button"
                                onClick={() => setViewMode('table')}
                                className={`min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 ${
                                    viewMode === 'table' ? 'bg-gray-900 text-white' : 'text-gray-700 hover:bg-gray-50'
                                }`}
                            >
                                <Table2 size={14} aria-hidden="true" />
                                Tabel Rincian
                            </button>
                        </div>
                    </div>

                    {viewMode === 'charts' ? (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                            {/* Transactions Pie Chart */}
                            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-2xs">
                                <div className="flex items-start justify-between gap-2 mb-4">
                                    <div>
                                        <h3 className="text-sm font-extrabold text-gray-900">Transaksi per jenis</h3>
                                        <p className="text-xs text-gray-600 mt-0.5">Distribusi jenis transaksi yang tercatat ({totalTxns} total)</p>
                                    </div>
                                    {selectedTxnName && (
                                        <button
                                            type="button"
                                            onClick={() => setSelectedTxnName(null)}
                                            className="text-xs font-bold text-emerald-800 hover:underline cursor-pointer"
                                        >
                                            Reset sorotan
                                        </button>
                                    )}
                                </div>

                                {transactionsByType.length > 0 && totalTxns > 0 ? (
                                    <>
                                        <ResponsiveContainer width="100%" height={220}>
                                            <PieChart>
                                                <Pie
                                                    data={transactionsByType}
                                                    dataKey="value"
                                                    nameKey="name"
                                                    cx="50%"
                                                    cy="50%"
                                                    innerRadius={52}
                                                    outerRadius={86}
                                                    paddingAngle={3}
                                                >
                                                    {transactionsByType.map((entry, i) => (
                                                        <Cell
                                                            key={entry.name || i}
                                                            fill={PIE_COLORS[i % PIE_COLORS.length]}
                                                            fillOpacity={!selectedTxnName || selectedTxnName === entry.name ? 1 : 0.3}
                                                            strokeWidth={0}
                                                        />
                                                    ))}
                                                </Pie>
                                                <Tooltip content={<ChartTip />} />
                                            </PieChart>
                                        </ResponsiveContainer>
                                        <div className="flex flex-wrap gap-2 mt-2">
                                            {transactionsByType.map((item, i) => {
                                                const active = selectedTxnName === item.name;
                                                return (
                                                    <button
                                                        key={item.name}
                                                        type="button"
                                                        onClick={() => setSelectedTxnName((prev) => (prev === item.name ? null : item.name))}
                                                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs transition cursor-pointer ${
                                                            active
                                                                ? 'bg-gray-900 text-white border-gray-900 font-bold'
                                                                : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                                                        }`}
                                                    >
                                                        <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                                                        <span>{item.name}</span>
                                                        <span className="font-extrabold tabular-nums">{item.value}</span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </>
                                ) : (
                                    <div className="h-[240px] flex flex-col items-center justify-center text-center bg-gray-50 rounded-xl border border-dashed border-gray-200">
                                        <p className="text-sm font-semibold text-gray-700">Belum ada data transaksi</p>
                                        <p className="text-xs text-gray-600 mt-1">Grafik akan muncul setelah transaksi tercatat.</p>
                                    </div>
                                )}
                            </div>

                            {/* Products Bar Chart */}
                            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-2xs">
                                <div className="mb-4">
                                    <h3 className="text-sm font-extrabold text-gray-900">Produk per status</h3>
                                    <p className="text-xs text-gray-600 mt-0.5">Jumlah listing berdasarkan status saat ini ({totalProductCount} total)</p>
                                </div>

                                {productsByStatus.length > 0 && totalProductCount > 0 ? (
                                    <ResponsiveContainer width="100%" height={240}>
                                        <BarChart data={productsByStatus} barCategoryGap="35%">
                                            <XAxis
                                                dataKey="name"
                                                tick={{ fontSize: 11, fill: '#4b5563', fontWeight: 600 }}
                                                axisLine={false}
                                                tickLine={false}
                                            />
                                            <YAxis
                                                tick={{ fontSize: 11, fill: '#4b5563' }}
                                                axisLine={false}
                                                tickLine={false}
                                                allowDecimals={false}
                                            />
                                            <Tooltip content={<ChartTip />} cursor={{ fill: '#f3f4f6' }} />
                                            <Bar dataKey="value" fill={BAR_COLOR} radius={[6, 6, 3, 3]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <div className="h-[240px] flex flex-col items-center justify-center text-center bg-gray-50 rounded-xl border border-dashed border-gray-200">
                                        <p className="text-sm font-semibold text-gray-700">Belum ada data produk</p>
                                        <p className="text-xs text-gray-600 mt-1">Distribusi status produk akan muncul saat warga mengunggah produk.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-2xs">
                                <h3 className="text-sm font-extrabold text-gray-900 mb-3">Rincian Transaksi per Jenis</h3>
                                {transactionsByType.length > 0 ? (
                                    <div className="divide-y divide-gray-100">
                                        {transactionsByType.map((item, idx) => {
                                            const pct = totalTxns > 0 ? Math.round((item.value / totalTxns) * 100) : 0;
                                            return (
                                                <div key={item.name} className="py-3 flex items-center justify-between gap-3">
                                                    <div className="flex items-center gap-2.5">
                                                        <span className="w-2.5 h-2.5 rounded-full" style={{ background: PIE_COLORS[idx % PIE_COLORS.length] }} />
                                                        <span className="text-sm font-semibold text-gray-800">{item.name}</span>
                                                    </div>
                                                    <div className="text-right tabular-nums">
                                                        <span className="text-sm font-extrabold text-gray-900">{item.value}</span>
                                                        <span className="text-xs text-gray-600 ml-2">({pct}%)</span>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <p className="text-xs text-gray-600 py-8 text-center">Belum ada transaksi tercatat.</p>
                                )}
                            </div>

                            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-2xs">
                                <h3 className="text-sm font-extrabold text-gray-900 mb-3">Rincian Produk per Status</h3>
                                {productsByStatus.length > 0 ? (
                                    <div className="divide-y divide-gray-100">
                                        {productsByStatus.map((item) => {
                                            const pct = totalProductCount > 0 ? Math.round((item.value / totalProductCount) * 100) : 0;
                                            return (
                                                <div key={item.name} className="py-3 flex items-center justify-between gap-3">
                                                    <span className="text-sm font-semibold text-gray-800">{item.name}</span>
                                                    <div className="text-right tabular-nums">
                                                        <span className="text-sm font-extrabold text-gray-900">{item.value}</span>
                                                        <span className="text-xs text-gray-600 ml-2">({pct}%)</span>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <p className="text-xs text-gray-600 py-8 text-center">Belum ada produk tercatat.</p>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* Quick actions */}
                <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-gray-600 mb-3">Aksi cepat pengelolaan</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        <ActionCard
                            href="/admin/verifications"
                            icon={Shield}
                            label="Verifikasi penjual"
                            sub={stats.pendingVerifications > 0 ? `${stats.pendingVerifications} menunggu` : 'Semua bersih'}
                            color="amber"
                        />
                        <ActionCard
                            href="/admin/reports"
                            icon={AlertTriangle}
                            label="Moderasi laporan"
                            sub={stats.pendingReports > 0 ? `${stats.pendingReports} laporan baru` : 'Tidak ada laporan'}
                            color="red"
                        />
                        <ActionCard
                            href="/admin/partners"
                            icon={HeartHandshake}
                            label="Kelola mitra"
                            sub="Peternak, maggot, kompos"
                            color="emerald"
                        />
                        <ActionCard
                            href="/admin/users"
                            icon={Users}
                            label="Kelola pengguna"
                            sub={`${stats.totalUsers} warga terdaftar`}
                            color="blue"
                        />
                    </div>
                </div>

            </div>
        </AppLayout>
    );
}
