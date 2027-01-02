import NavbarLayout from '@/Layouts/NavbarLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Printer, ArrowLeft, Scale, Users, Coins, Utensils } from 'lucide-react';

export default function Report({ esg, globalImpact, currentPeriod = 'all' }) {
    const metrics = esg?.metrics || {};
    const standards = esg?.standards || {};
    const categories = esg?.categories || {};
    const modes = esg?.modes || {};

    const hasCategoryData = Object.values(categories).some((c) => c.transactions > 0);
    const totalRescuedKg = Number(metrics.total_food_rescued_kg) || 0;
    const humanKg = Number(metrics.human_consumption_kg) || 0;
    const partnerKg = Number(metrics.compost_feed_kg) || 0;
    const humanPct = totalRescuedKg > 0 ? Math.min(100, Math.round((humanKg / totalRescuedKg) * 100)) : 0;
    const partnerPct = totalRescuedKg > 0 ? Math.max(0, 100 - humanPct) : 0;

    const handlePeriodChange = (period) => {
        router.get('/impact/report', { period }, { preserveState: true });
    };

    const handlePrint = () => {
        window.print();
    };

    const modeLabels = [
        ['sale', 'Jual beli terjangkau'],
        ['barter', 'Barter hasil bumi'],
        ['donation', 'Donasi warga'],
        ['partner_transfer', 'Pengalihan ke mitra'],
    ];

    const periodLabel = currentPeriod === 'all'
        ? 'Seluruh periode'
        : currentPeriod === 'year'
            ? 'Tahun berjalan'
            : 'Bulan berjalan';

    return (
        <NavbarLayout>
            <Head title="Laporan Dampak Desa | Replate" />

            <div className="w-full max-w-5xl mx-auto space-y-6 print:m-0 print:p-0 print:max-w-none py-2 sm:py-4">
                {/* Action Bar (Hidden on print) */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200 print:hidden">
                    <div className="flex items-center gap-3">
                        <Link
                            href="/impact"
                            aria-label="Kembali ke halaman dampak"
                            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center p-2.5 text-gray-700 hover:text-gray-950 bg-white hover:bg-gray-100 rounded-xl border border-gray-200 transition shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800 focus-visible:ring-offset-2"
                        >
                            <ArrowLeft size={18} aria-hidden="true" />
                        </Link>
                        <div>
                            <h1 className="text-xl sm:text-2xl font-extrabold text-gray-950">
                                Laporan Penyelamatan Pangan
                            </h1>
                            <p className="text-xs sm:text-sm text-gray-600 mt-0.5">
                                Rekap resmi transaksi selesai untuk arsip desa atau dicetak menjadi PDF.
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <div className="flex bg-stone-100 p-1 rounded-xl text-xs sm:text-sm font-semibold border border-stone-200">
                            {[
                                { id: 'all', label: 'Semua' },
                                { id: 'year', label: 'Tahun Ini' },
                                { id: 'month', label: 'Bulan Ini' },
                            ].map((opt) => (
                                <button
                                    key={opt.id}
                                    type="button"
                                    onClick={() => handlePeriodChange(opt.id)}
                                    className={`min-h-[44px] px-3.5 py-1.5 rounded-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800 ${
                                        currentPeriod === opt.id
                                            ? 'bg-white text-emerald-900 shadow-xs font-bold'
                                            : 'text-gray-700 hover:text-gray-950'
                                    }`}
                                >
                                    {opt.label}
                                </button>
                            ))}
                        </div>

                        <button
                            type="button"
                            onClick={handlePrint}
                            className="inline-flex min-h-[44px] items-center gap-2 px-4 py-2 text-xs sm:text-sm font-bold text-white bg-emerald-800 hover:bg-emerald-900 rounded-xl shadow-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800 focus-visible:ring-offset-2"
                        >
                            <Printer size={16} aria-hidden="true" />
                            <span>Cetak / PDF</span>
                        </button>
                    </div>
                </div>

                {/* Printable Document Sheet */}
                <article className="bg-white rounded-2xl border border-gray-200 border-t-4 border-t-emerald-800 p-6 sm:p-10 md:p-12 shadow-xs space-y-8 print:border-none print:shadow-none print:p-0">
                    {/* Document Masthead */}
                    <header className="bg-stone-50/70 rounded-xl border border-stone-200 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                            <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                                Replate · Rekap Pangan Desa
                            </p>
                            <h2 className="text-xl sm:text-2xl font-extrabold text-gray-950 tracking-tight mt-1">
                                Laporan Dampak Lingkungan &amp; Sosial
                            </h2>
                            <p className="text-xs sm:text-sm text-gray-700 mt-1">
                                Rekap penyaluran pangan berlebih dan pengalihan sisa organik ke mitra pengolah.
                            </p>
                        </div>

                        <dl className="text-xs sm:text-sm text-gray-700 space-y-1 sm:text-right shrink-0 bg-white px-4 py-3 rounded-lg border border-stone-200">
                            <div>
                                <dt className="inline">Periode: </dt>
                                <dd className="inline font-bold text-gray-950">{periodLabel}</dd>
                            </div>
                            <div>
                                <dt className="inline">Diterbitkan: </dt>
                                <dd className="inline font-semibold text-gray-900">{esg?.generated_at}</dd>
                            </div>
                            <div>
                                <dt className="inline">Transaksi selesai: </dt>
                                <dd className="inline font-bold text-emerald-900 tabular-nums">{metrics.completed_tx ?? 0}</dd>
                            </div>
                        </dl>
                    </header>

                    {metrics.transactions_missing_weight_snapshot > 0 && (
                        <aside className="p-4 bg-amber-50 border border-amber-300 rounded-xl text-sm text-amber-950">
                            <strong>Data berat belum lengkap.</strong>{' '}
                            {metrics.transactions_missing_weight_snapshot.toLocaleString('id-ID')} transaksi dalam periode ini belum memiliki catatan berat sehingga tidak masuk dalam total berat.
                        </aside>
                    )}

                    {/* Section 1: Primary Figures */}
                    <section aria-labelledby="sec-ringkasan" className="space-y-4">
                        <h3 id="sec-ringkasan" className="text-base font-extrabold text-gray-950">
                            1. Ringkasan Capaian Utama
                        </h3>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            <div className="p-5 rounded-xl bg-emerald-900 text-white flex flex-col justify-between">
                                <div className="flex items-center justify-between gap-2 text-emerald-200">
                                    <span className="text-xs font-semibold">Pangan terselamatkan</span>
                                    <Scale size={16} aria-hidden="true" />
                                </div>
                                <p className="text-3xl font-black mt-3 tabular-nums">
                                    {totalRescuedKg.toLocaleString('id-ID')}{' '}
                                    <span className="text-sm font-semibold text-emerald-200">kg</span>
                                </p>
                            </div>

                            <div className="p-5 rounded-xl bg-white border border-gray-200 flex flex-col justify-between">
                                <div className="flex items-center justify-between gap-2 text-gray-600">
                                    <span className="text-xs font-semibold">Estimasi porsi warga</span>
                                    <Utensils size={16} className="text-emerald-800" aria-hidden="true" />
                                </div>
                                <p className="text-2xl sm:text-3xl font-extrabold text-gray-950 mt-3 tabular-nums">
                                    ~{(metrics.meals_distributed ?? 0).toLocaleString('id-ID')}
                                </p>
                            </div>

                            <div className="p-5 rounded-xl bg-white border border-gray-200 flex flex-col justify-between">
                                <div className="flex items-center justify-between gap-2 text-gray-600">
                                    <span className="text-xs font-semibold">Perputaran transaksi</span>
                                    <Coins size={16} className="text-amber-700" aria-hidden="true" />
                                </div>
                                <p className="text-2xl font-extrabold text-gray-950 mt-3 tabular-nums">
                                    Rp {(metrics.economic_circular_value ?? 0).toLocaleString('id-ID')}
                                </p>
                            </div>

                            <div className="p-5 rounded-xl bg-white border border-gray-200 flex flex-col justify-between">
                                <div className="flex items-center justify-between gap-2 text-gray-600">
                                    <span className="text-xs font-semibold">Partisipasi akun</span>
                                    <Users size={16} className="text-emerald-800" aria-hidden="true" />
                                </div>
                                <p className="text-lg font-extrabold text-gray-950 mt-3 tabular-nums">
                                    {globalImpact?.total_users || 0} Warga · {globalImpact?.total_partners || 0} Mitra
                                </p>
                            </div>
                        </div>

                        {/* Secondary environmental estimates strip */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div className="p-4 rounded-xl bg-stone-50 border border-stone-200">
                                <span className="text-xs font-semibold text-gray-600 block">Estimasi CO₂e dihindari</span>
                                <span className="text-lg font-extrabold text-emerald-900 tabular-nums mt-1 block">
                                    {(metrics.co2_avoided_kg ?? 0).toLocaleString('id-ID')} kg CO₂e
                                </span>
                            </div>
                            <div className="p-4 rounded-xl bg-stone-50 border border-stone-200">
                                <span className="text-xs font-semibold text-gray-600 block">Estimasi metana (CH₄)</span>
                                <span className="text-lg font-extrabold text-gray-950 tabular-nums mt-1 block">
                                    {(metrics.methane_avoided_kg ?? 0).toLocaleString('id-ID')} kg CH₄
                                </span>
                            </div>
                            <div className="p-4 rounded-xl bg-stone-50 border border-stone-200">
                                <span className="text-xs font-semibold text-gray-600 block">Estimasi jejak air</span>
                                <span className="text-lg font-extrabold text-gray-950 tabular-nums mt-1 block">
                                    {(metrics.water_footprint_saved_liters ?? 0).toLocaleString('id-ID')} L{' '}
                                    <span className="text-xs font-semibold text-gray-600">
                                        (~{(Number(metrics.water_footprint_saved_liters || 0) / 1000).toFixed(1)} m³)
                                    </span>
                                </span>
                            </div>
                        </div>
                    </section>

                    {/* Section 2: Unified Flow Bar */}
                    <section aria-labelledby="sec-aliran" className="p-5 sm:p-6 rounded-xl bg-stone-50 border border-stone-200 space-y-3">
                        <h3 id="sec-aliran" className="text-base font-extrabold text-gray-950">
                            2. Proporsi Pemanfaatan Pangan
                        </h3>

                        <div className="w-full h-3.5 bg-stone-200 rounded-full overflow-hidden flex" aria-label="Proporsi pemanfaatan pangan">
                            <div
                                className="bg-emerald-800 h-full"
                                style={{ width: `${humanPct}%` }}
                                title={`Konsumsi manusia: ${humanKg} kg (${humanPct}%)`}
                            />
                            <div
                                className="bg-amber-600 h-full"
                                style={{ width: `${partnerPct}%` }}
                                title={`Pakan & kompos mitra: ${partnerKg} kg (${partnerPct}%)`}
                            />
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm pt-1">
                            <div className="flex items-center gap-2">
                                <span className="w-3 h-3 rounded-xs bg-emerald-800 inline-block shrink-0" aria-hidden="true" />
                                <span className="text-gray-800">
                                    Konsumsi manusia (jual, barter, donasi):{' '}
                                    <strong className="text-gray-950 tabular-nums">{humanKg} kg ({humanPct}%)</strong>
                                </span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="w-3 h-3 rounded-xs bg-amber-600 inline-block shrink-0" aria-hidden="true" />
                                <span className="text-gray-800">
                                    Pakan ternak &amp; kompos mitra:{' '}
                                    <strong className="text-gray-950 tabular-nums">{partnerKg} kg ({partnerPct}%)</strong>
                                </span>
                            </div>
                        </div>
                    </section>

                    {/* Section 3 & 4: Clean Framed Tables */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <section aria-labelledby="sec-kategori" className="rounded-xl border border-gray-200 overflow-hidden self-start">
                            <div className="px-4 py-3 bg-stone-50 border-b border-gray-200">
                                <h3 id="sec-kategori" className="text-sm font-extrabold text-gray-950">
                                    3. Rincian per Kategori Pangan
                                </h3>
                            </div>
                            {hasCategoryData ? (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse text-xs sm:text-sm">
                                        <thead>
                                            <tr className="border-b border-gray-200 text-gray-600 font-semibold">
                                                <th className="py-2.5 px-4">Kategori</th>
                                                <th className="py-2.5 px-3 text-right whitespace-nowrap">Jml</th>
                                                <th className="py-2.5 px-4 text-right whitespace-nowrap">Berat</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-200">
                                            {Object.entries(categories).map(([key, cat]) => (
                                                <tr key={key}>
                                                    <td className="py-2.5 px-4 text-gray-800 font-medium">{cat.label}</td>
                                                    <td className="py-2.5 px-3 text-right text-gray-700 tabular-nums whitespace-nowrap">{cat.transactions}x</td>
                                                    <td className="py-2.5 px-4 text-right font-bold text-gray-950 tabular-nums whitespace-nowrap">
                                                        {cat.weight_kg} kg ({cat.percentage}%)
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <p className="text-sm text-gray-700 p-4">
                                    Belum ada transaksi selesai pada periode ini.
                                </p>
                            )}
                        </section>

                        <section aria-labelledby="sec-jalur" className="rounded-xl border border-gray-200 overflow-hidden self-start">
                            <div className="px-4 py-3 bg-stone-50 border-b border-gray-200">
                                <h3 id="sec-jalur" className="text-sm font-extrabold text-gray-950">
                                    4. Rincian per Jalur Transaksi
                                </h3>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                                    <thead>
                                        <tr className="border-b border-gray-200 text-gray-600 font-semibold">
                                            <th className="py-2.5 px-4">Jalur</th>
                                            <th className="py-2.5 px-3 text-right whitespace-nowrap">Transaksi</th>
                                            <th className="py-2.5 px-4 text-right whitespace-nowrap">Berat</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200">
                                        {modeLabels.map(([key, label]) => {
                                            const m = modes[key] || { count: 0, weight_kg: 0 };
                                            return (
                                                <tr key={key}>
                                                    <td className="py-2.5 px-4 text-gray-800 font-medium">{label}</td>
                                                    <td className="py-2.5 px-3 text-right text-gray-700 tabular-nums whitespace-nowrap">{m.count}</td>
                                                    <td className="py-2.5 px-4 text-right font-bold text-gray-950 tabular-nums whitespace-nowrap">{m.weight_kg} kg</td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </section>
                    </div>

                    {/* Methodological Notes */}
                    <footer className="pt-5 border-t border-gray-200 text-xs text-gray-700 space-y-1.5">
                        <p className="font-bold text-gray-950 text-sm">Catatan Perhitungan</p>
                        <p className="leading-relaxed">{standards.framework}.</p>
                        <p className="leading-relaxed text-gray-700">
                            Faktor acuan internal: karbon {standards.emission_factor}; metana {standards.methane_factor}; jejak air {standards.water_factor}; serta perkiraan 350 g per porsi konsumsi manusia.
                        </p>
                    </footer>
                </article>
            </div>
        </NavbarLayout>
    );
}
