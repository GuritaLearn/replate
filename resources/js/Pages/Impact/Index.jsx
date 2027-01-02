import { Head, Link } from '@inertiajs/react';
import NavbarLayout from '@/Layouts/NavbarLayout';
import {
    BarChart,
    Bar,
    Cell,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    CartesianGrid,
} from 'recharts';
import { FileText, ArrowUpRight, MapPin, Coins } from 'lucide-react';

const CATEGORY_LABELS = {
    siap_santap: 'Siap Santap',
    roti_kue: 'Roti & Kue',
    makanan_kemasan: 'Kemasan',
    sayur: 'Sayur',
    buah: 'Buah',
    daging_ikan_telur: 'Daging & Telur',
    bahan_pokok: 'Bahan Pokok',
    produk_olahan: 'Olahan UMKM',
    olahan_umkm: 'Olahan UMKM',
    pakan_kompos: 'Pakan / Kompos',
    sisa_organik: 'Pakan / Kompos',
    mentah: 'Bahan Pokok',
    olahan: 'Olahan UMKM',
    hasil_bumi: 'Sayur & Buah',
};

const MODE_LABELS = [
    ['sale', 'Jual beli terjangkau', 'bg-emerald-800'],
    ['barter', 'Barter hasil bumi', 'bg-emerald-600'],
    ['donation', 'Donasi warga', 'bg-stone-600'],
    ['partner_transfer', 'Pengalihan ke mitra', 'bg-amber-700'],
];

function CategoryTooltip({ active, payload }) {
    if (!active || !payload?.length) return null;
    const item = payload[0].payload;
    return (
        <div className="bg-white border border-gray-200 rounded-xl px-3.5 py-2.5 shadow-md text-xs">
            <p className="font-bold text-gray-950">{item.name}</p>
            <p className="text-emerald-900 font-bold mt-1 tabular-nums">
                {item.weight_kg} kg ({item.percentage}%)
            </p>
            <p className="text-gray-600 mt-0.5 tabular-nums">
                {item.transactions} transaksi selesai
            </p>
        </div>
    );
}

function ImpactContent({ impact, topContributors = [] }) {
    const categories = impact?.categories ?? {};
    const modes = impact?.modes ?? {};
    const villages = impact?.villages ?? [];

    const chartData = Object.entries(categories)
        .filter(([, cat]) => (cat.transactions ?? 0) > 0)
        .map(([key, cat]) => ({
            key,
            name: CATEGORY_LABELS[key] ?? cat.label ?? key,
            weight_kg: Number(cat.weight_kg) || 0,
            percentage: Number(cat.percentage) || 0,
            transactions: Number(cat.transactions) || 0,
            isCompost: key === 'pakan_kompos',
        }))
        .sort((a, b) => b.weight_kg - a.weight_kg);

    const totalAccounts = (impact?.total_users ?? 0) + (impact?.total_partners ?? 0);
    const totalCompletedTx = Number(impact?.total_completed_tx ?? 0);

    return (
        <div className="w-full space-y-8 py-6 sm:py-8">
            {/* Header Banner */}
            <header className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
                <div className="max-w-2xl">
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-800 mb-1.5">
                        Transparansi Penyaluran Pangan Desa
                    </p>
                    <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-gray-950 tracking-tight">
                        Dampak Replate
                    </h1>
                    <p className="text-sm sm:text-base text-gray-700 mt-2 leading-relaxed">
                        Catatan pangan yang berhasil diselamatkan warga dan mitra pengolah dari transaksi selesai.
                    </p>
                </div>

                <Link
                    href="/impact/report"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 px-5 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-bold rounded-xl transition shadow-xs shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-emerald-800"
                >
                    <FileText size={16} aria-hidden="true" />
                    <span>Buka Laporan Cetak</span>
                </Link>
            </header>

            {impact?.transactions_missing_weight_snapshot > 0 && (
                <aside className="p-4 bg-amber-50 border border-amber-300 rounded-xl text-sm text-amber-950">
                    <strong>Data berat belum lengkap.</strong>{' '}
                    {impact.transactions_missing_weight_snapshot.toLocaleString('id-ID')} transaksi selesai belum memiliki catatan berat sehingga tidak masuk dalam total kilogram.
                </aside>
            )}

            {/* Focal Summary + Unified Metrics Row */}
            <section aria-label="Ringkasan dampak utama" className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                <div className="lg:col-span-4 bg-emerald-900 text-white rounded-2xl p-6 sm:p-7 flex flex-col justify-between shadow-xs">
                    <div>
                        <p className="text-xs font-semibold text-emerald-200">
                            Total pangan terselamatkan
                        </p>
                        <div className="mt-2.5 flex items-baseline gap-2">
                            <span className="text-4xl sm:text-5xl font-black tracking-tight tabular-nums">
                                {impact?.total_weight_kg ?? 0}
                            </span>
                            <span className="text-lg font-bold text-emerald-200">kg</span>
                        </div>
                    </div>
                    <p className="mt-5 pt-4 border-t border-emerald-800 text-sm text-emerald-100 leading-relaxed">
                        Setara sekitar <strong className="text-white tabular-nums">{(impact?.total_meals_saved ?? 0).toLocaleString('id-ID')}</strong> porsi konsumsi warga.
                    </p>
                </div>

                <div className="lg:col-span-8 bg-white rounded-2xl border border-gray-200 shadow-2xs grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-gray-200">
                    <div className="p-6 flex flex-col justify-between">
                        <div>
                            <p className="text-xs font-semibold text-gray-600">Nilai transaksi selesai</p>
                            <p className="text-2xl sm:text-[26px] font-extrabold text-gray-950 mt-2.5 tabular-nums">
                                Rp {(impact?.total_economic_value ?? 0).toLocaleString('id-ID')}
                            </p>
                        </div>
                        <p className="text-xs text-gray-600 mt-4 pt-3 border-t border-gray-100">
                            {totalCompletedTx} transaksi selesai tercatat
                        </p>
                    </div>

                    <div className="p-6 flex flex-col justify-between">
                        <div>
                            <p className="text-xs font-semibold text-gray-600">Estimasi emisi CO₂e</p>
                            <p className="text-2xl sm:text-[26px] font-extrabold text-emerald-900 mt-2.5 tabular-nums">
                                {impact?.total_co2_kg ?? 0}{' '}
                                <span className="text-sm font-semibold text-gray-700">kg</span>
                            </p>
                        </div>
                        <p className="text-xs text-gray-600 mt-4 pt-3 border-t border-gray-100">
                            Dihitung dengan faktor internal
                        </p>
                    </div>

                    <div className="p-6 flex flex-col justify-between">
                        <div>
                            <p className="text-xs font-semibold text-gray-600">Anggota komunitas</p>
                            <p className="text-2xl sm:text-[26px] font-extrabold text-gray-950 mt-2.5 tabular-nums">
                                {totalAccounts}{' '}
                                <span className="text-sm font-semibold text-gray-700">akun</span>
                            </p>
                        </div>
                        <p className="text-xs text-gray-600 mt-4 pt-3 border-t border-gray-100">
                            {impact?.total_users ?? 0} warga dan {impact?.total_partners ?? 0} mitra pengolah
                        </p>
                    </div>
                </div>
            </section>

            {/* Visual Charts & Distribution */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                {/* Recharts Horizontal Bar Chart */}
                <section aria-labelledby="category-breakdown" className="lg:col-span-7 bg-white rounded-2xl border border-gray-200 p-6 sm:p-7 shadow-2xs flex flex-col justify-between">
                    <div>
                        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 mb-5">
                            <div>
                                <h2 id="category-breakdown" className="text-lg font-extrabold text-gray-950">
                                    Kategori pangan mana yang paling banyak terselamatkan?
                                </h2>
                                <p className="text-xs sm:text-sm text-gray-600 mt-0.5">
                                    Perbandingan total kilogram berdasarkan kategori pada transaksi selesai.
                                </p>
                            </div>
                        </div>

                        {chartData.length > 0 ? (
                            <div className="h-72 sm:h-80 w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart
                                        data={chartData}
                                        layout="vertical"
                                        margin={{ top: 4, right: 20, left: 4, bottom: 4 }}
                                    >
                                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e5e7eb" />
                                        <XAxis
                                            type="number"
                                            tick={{ fontSize: 12, fill: '#4b5563' }}
                                            axisLine={{ stroke: '#d1d5db' }}
                                            tickLine={false}
                                            unit=" kg"
                                        />
                                        <YAxis
                                            type="category"
                                            dataKey="name"
                                            width={118}
                                            tick={{ fontSize: 12, fill: '#111827', fontWeight: 600 }}
                                            axisLine={false}
                                            tickLine={false}
                                        />
                                        <Tooltip content={<CategoryTooltip />} cursor={{ fill: '#f5f5f4' }} />
                                        <Bar dataKey="weight_kg" radius={[0, 6, 6, 0]} barSize={22}>
                                            {chartData.map((entry) => (
                                                <Cell
                                                    key={entry.key}
                                                    fill={entry.isCompost ? '#b45309' : '#065f46'}
                                                />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        ) : (
                            <p className="text-sm text-gray-700 py-12 text-center bg-stone-50 rounded-xl border border-stone-200">
                                Belum ada transaksi selesai untuk ditampilkan per kategori.
                            </p>
                        )}
                    </div>

                    {chartData.length > 0 && (
                        <div className="mt-4 pt-3.5 border-t border-gray-100 flex flex-wrap items-center gap-4 text-xs text-gray-700">
                            <span className="inline-flex items-center gap-1.5 font-medium">
                                <span className="w-3 h-3 rounded-xs bg-emerald-800 inline-block" aria-hidden="true" />
                                Pangan konsumsi warga
                            </span>
                            <span className="inline-flex items-center gap-1.5 font-medium">
                                <span className="w-3 h-3 rounded-xs bg-amber-700 inline-block" aria-hidden="true" />
                                Sisa organik (pakan / kompos)
                            </span>
                        </div>
                    )}
                </section>

                {/* Right Column: Modes & Villages */}
                <div className="lg:col-span-5 flex flex-col gap-6">
                    <section aria-labelledby="transaction-modes" className="bg-white rounded-2xl border border-gray-200 p-6 shadow-2xs flex-1">
                        <h2 id="transaction-modes" className="text-base font-extrabold text-gray-950">
                            Jalur pemanfaatan pangan
                        </h2>
                        <p className="text-xs text-gray-600 mt-0.5 mb-4">
                            Proporsi transaksi selesai di tiap jalur penyaluran.
                        </p>

                        <div className="space-y-3.5">
                            {MODE_LABELS.map(([key, label, barColor]) => {
                                const count = Number(modes[key]?.count ?? 0);
                                const pct = totalCompletedTx > 0 ? Math.round((count / totalCompletedTx) * 100) : 0;
                                return (
                                    <div key={key} className="space-y-1.5">
                                        <div className="flex items-center justify-between text-xs sm:text-sm">
                                            <span className="font-semibold text-gray-800">{label}</span>
                                            <span className="font-bold text-gray-950 tabular-nums">
                                                {count} <span className="text-xs font-medium text-gray-600">({pct}%)</span>
                                            </span>
                                        </div>
                                        <div className="w-full h-2 bg-stone-100 rounded-full overflow-hidden">
                                            <div className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </section>

                    <section aria-labelledby="village-breakdown" className="bg-stone-50 rounded-2xl border border-stone-200 p-6">
                        <h2 id="village-breakdown" className="text-base font-extrabold text-gray-950">
                            Sebaran desa asal produk
                        </h2>
                        <p className="text-xs text-gray-600 mt-0.5 mb-3">
                            Akumulasi berat transaksi selesai per desa.
                        </p>

                        {villages.length > 0 ? (
                            <ol className="divide-y divide-stone-200">
                                {villages.map((v, idx) => (
                                    <li key={JSON.stringify([v.kecamatan, v.desa])} className="py-3 first:pt-1 last:pb-0 flex items-center justify-between gap-4 text-sm">
                                        <div className="min-w-0 flex items-start gap-2.5">
                                            <span className="text-xs font-bold text-emerald-800 mt-0.5 tabular-nums">
                                                {String(idx + 1).padStart(2, '0')}
                                            </span>
                                            <div className="min-w-0">
                                                <p className="font-bold text-gray-950 flex items-center gap-1">
                                                    <MapPin size={13} className="text-emerald-800 shrink-0" aria-hidden="true" />
                                                    <span>Desa {v.desa}</span>
                                                </p>
                                                <p className="text-xs text-gray-700 mt-0.5">
                                                    {v.kecamatan ? `Kec. ${v.kecamatan} · ` : ''}{v.count} transaksi
                                                </p>
                                            </div>
                                        </div>
                                        <span className="shrink-0 font-extrabold text-emerald-900 tabular-nums">
                                            {v.weight_kg} kg
                                        </span>
                                    </li>
                                ))}
                            </ol>
                        ) : (
                            <p className="text-sm text-gray-700 py-3">
                                Belum ada transaksi selesai dengan data desa.
                            </p>
                        )}
                    </section>
                </div>
            </div>

            {/* Top Contributors Cards/List */}
            <section aria-labelledby="top-contributors" className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-7 shadow-2xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                    <div>
                        <h2 id="top-contributors" className="text-lg font-extrabold text-gray-950">
                            Warga kontributor teraktif
                        </h2>
                        <p className="text-xs sm:text-sm text-gray-600 mt-0.5">
                            Peringkat berdasarkan berat pangan terselamatkan dan RePoin komunitas.
                        </p>
                    </div>
                </div>

                {topContributors.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
                        {topContributors.map((person) => (
                            <Link
                                key={person.id}
                                href={`/user/${person.id}`}
                                className="group p-4 rounded-xl border border-gray-200 hover:border-emerald-700 hover:bg-emerald-50/30 transition flex flex-col justify-between gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800"
                            >
                                <div className="space-y-1.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-xs font-extrabold text-emerald-800 tabular-nums">
                                            #{person.rank}
                                        </span>
                                        <ArrowUpRight size={14} className="text-gray-500 group-hover:text-emerald-800 transition" aria-hidden="true" />
                                    </div>
                                    <p className="font-bold text-gray-950 text-sm line-clamp-1 group-hover:text-emerald-900">
                                        {person.name}
                                    </p>
                                    <p className="text-xs text-gray-600">
                                        {person.level_title}
                                    </p>
                                </div>

                                <div className="pt-2.5 border-t border-gray-100 flex items-center justify-between gap-2 text-xs">
                                    <span className="font-extrabold text-gray-950 tabular-nums">
                                        {person.weight_saved_kg} kg
                                    </span>
                                    <span className="inline-flex items-center gap-1 font-bold text-amber-900 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md tabular-nums">
                                        <Coins size={11} className="text-amber-700" aria-hidden="true" />
                                        {person.points}
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>
                ) : (
                    <p className="text-sm text-gray-700 py-4">
                        Belum ada data kontributor warga yang tercatat.
                    </p>
                )}
            </section>

            {/* Calculation Notes */}
            <section aria-labelledby="calculation-notes" className="bg-stone-50 rounded-2xl border border-stone-200 p-6">
                <h2 id="calculation-notes" className="text-sm font-extrabold text-gray-950">
                    Catatan pembacaan angka
                </h2>
                <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-3 text-xs sm:text-sm leading-relaxed text-gray-700">
                    <p>
                        <strong className="text-gray-950">Berat pangan:</strong> dijumlahkan dari berat yang tercatat saat transaksi selesai.
                    </p>
                    <p>
                        <strong className="text-gray-950">Estimasi CO₂e:</strong> dihitung memakai faktor internal Replate, bukan pengukuran emisi lapangan.
                    </p>
                    <p>
                        <strong className="text-gray-950">Setara porsi:</strong> dihitung dari pangan layak konsumsi warga (tidak termasuk pengalihan ke mitra).
                    </p>
                </div>
            </section>
        </div>
    );
}

export default function Impact({ impact, topContributors = [] }) {
    return (
        <NavbarLayout>
            <Head title="Transparansi & Dampak Lingkungan | Replate" />
            <ImpactContent impact={impact} topContributors={topContributors} />
        </NavbarLayout>
    );
}
