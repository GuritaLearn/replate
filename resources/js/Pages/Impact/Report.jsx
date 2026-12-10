import NavbarLayout from '@/Layouts/NavbarLayout';
import { Head, Link, router } from '@inertiajs/react';
import {
    FileText,
    Printer,
    ArrowLeft,
    Leaf,
    Flame,
    Droplets,
    HeartHandshake,
    Coins,
    Building2,
} from 'lucide-react';

export default function Report({ esg, globalImpact, currentPeriod = 'all' }) {
    const metrics = esg?.metrics || {};
    const standards = esg?.standards || {};

    const handlePeriodChange = (period) => {
        router.get('/impact/report', { period }, { preserveState: true });
    };

    const handlePrint = () => {
        window.print();
    };

    return (
        <NavbarLayout>
            <Head title="Laporan Dampak Lingkungan & Sosial | Replate" />

            <div className="w-full space-y-8 print:m-0 print:p-0 print:max-w-none py-2 sm:py-4">
                {/* Navigation & Header Controls (Hidden on print) */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200 print:hidden">
                    <div className="flex items-center gap-3.5">
                        <Link
                            href="/impact"
                            aria-label="Kembali ke halaman dampak"
                            className="inline-flex min-h-11 min-w-11 items-center justify-center p-2.5 text-gray-600 hover:text-gray-900 bg-white hover:bg-gray-100 rounded-xl border border-gray-200 transition shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800 focus-visible:ring-offset-2"
                        >
                            <ArrowLeft size={18} aria-hidden="true" />
                        </Link>
                        <div>
                            <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900 flex items-center gap-2">
                                <FileText size={22} className="text-emerald-600" />
                                Laporan Dampak Lingkungan & Sosial
                            </h1>
                            <p className="text-xs sm:text-sm text-gray-600 mt-0.5">
                                Ringkasan transaksi selesai dan estimasi dampak berdasarkan asumsi internal Replate.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        {/* Period Filter */}
                        <div className="flex bg-gray-100 p-1 rounded-xl text-xs sm:text-sm font-semibold border border-gray-200">
                            <button
                                onClick={() => handlePeriodChange('all')}
                                className={`min-h-11 px-3.5 py-1.5 rounded-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800 focus-visible:ring-offset-2 ${
                                    currentPeriod === 'all'
                                        ? 'bg-white text-emerald-800 shadow-xs font-bold'
                                        : 'text-gray-600 hover:text-gray-900'
                                }`}
                            >
                                Semua
                            </button>
                            <button
                                onClick={() => handlePeriodChange('year')}
                                className={`min-h-11 px-3.5 py-1.5 rounded-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800 focus-visible:ring-offset-2 ${
                                    currentPeriod === 'year'
                                        ? 'bg-white text-emerald-800 shadow-xs font-bold'
                                        : 'text-gray-600 hover:text-gray-900'
                                }`}
                            >
                                Tahun Ini
                            </button>
                            <button
                                onClick={() => handlePeriodChange('month')}
                                className={`min-h-11 px-3.5 py-1.5 rounded-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800 focus-visible:ring-offset-2 ${
                                    currentPeriod === 'month'
                                        ? 'bg-white text-emerald-800 shadow-xs font-bold'
                                        : 'text-gray-600 hover:text-gray-900'
                                }`}
                            >
                                Bulan Ini
                            </button>
                        </div>

                        {/* Print / Save PDF Button */}
                        <button
                            onClick={handlePrint}
                            className="inline-flex min-h-11 items-center gap-2 px-4 py-2 text-xs sm:text-sm font-bold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl shadow-xs transition active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800 focus-visible:ring-offset-2"
                        >
                            <Printer size={16} />
                            Cetak / PDF
                        </button>
                    </div>
                </div>

                {/* Formal Printable Document Card */}
                <div className="bg-white rounded-3xl border border-gray-200 p-8 sm:p-10 md:p-12 shadow-xs space-y-8 print:border-none print:shadow-none print:p-0">
                    {/* Document Header */}
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pb-6 border-b-2 border-emerald-600">
                        <div>
                            <div className="flex items-center gap-2">
                                <Leaf size={24} className="text-emerald-700" />
                                <span className="text-2xl font-black tracking-tight text-emerald-800">REPLATE</span>
                                <span className="text-xs px-2.5 py-0.5 bg-emerald-100 text-emerald-900 rounded-lg font-bold uppercase border border-emerald-200">
                                    RINGKASAN
                                </span>
                            </div>
                            <h2 className="text-lg sm:text-xl font-extrabold text-gray-900 mt-2">
                                Ringkasan Dampak Lingkungan & Sosial
                            </h2>
                            <p className="text-xs sm:text-sm text-gray-600 mt-1">
                                Platform Penyelamatan Makanan Surplus Desa Terintegrasi
                            </p>
                        </div>
                        <div className="text-left sm:text-right text-xs sm:text-sm text-gray-600 space-y-1">
                            <div>
                                Jenis: <strong className="text-gray-900 font-bold">Ringkasan dampak</strong>
                            </div>
                            <div>
                                Waktu Terbit: <span className="text-gray-800 font-semibold">{esg?.generated_at}</span>
                            </div>
                            <div>
                                Cakupan: <span className="font-bold text-emerald-800 capitalize">{currentPeriod === 'all' ? 'Seluruh Periode Operasional' : currentPeriod === 'year' ? 'Tahun Berjalan' : 'Bulan Berjalan'}</span>
                            </div>
                        </div>
                    </div>

                    <div className="p-5 bg-emerald-50 border border-emerald-200 rounded-2xl text-sm text-emerald-950 leading-relaxed">
                        Laporan ini merangkum transaksi yang selesai di Replate. Berat per transaksi berasal dari snapshot saat transaksi diselesaikan. Emisi, metana, jejak air, dan porsi merupakan estimasi dengan faktor internal, bukan hasil pengukuran lapangan atau audit pihak ketiga.
                    </div>

                    {metrics.transactions_missing_weight_snapshot > 0 && (
                        <aside className="p-4 bg-amber-50 border border-amber-300 rounded-xl text-sm text-amber-950">
                            <strong>Data berat belum lengkap.</strong>{' '}
                            {metrics.transactions_missing_weight_snapshot.toLocaleString('id-ID')} transaksi dalam periode ini tidak memiliki snapshot berat, sehingga tidak masuk dalam metrik berat dan estimasi turunannya.
                        </aside>
                    )}

                    {/* Key Metrics Grid */}
                    <div>
                        <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-gray-500 mb-4">
                            1. Indikator Kinerja Dampak Lingkungan (Environmental Metrics)
                        </h3>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                            <div className="p-5 bg-gray-50 rounded-2xl border border-gray-200">
                                <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-gray-700">
                                    <Leaf size={16} className="text-emerald-600" />
                                    Berat pangan pada transaksi selesai
                                </div>
                                <div className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-2">
                                    {metrics.total_food_rescued_kg?.toLocaleString('id-ID')} <span className="text-xs sm:text-sm font-semibold text-gray-500">kg</span>
                                </div>
                                <div className="text-xs text-emerald-700 font-bold mt-1">
                                    ~{metrics.total_food_rescued_tons} Ton Metric
                                </div>
                            </div>

                            <div className="p-5 bg-gray-50 rounded-2xl border border-gray-200">
                                <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-gray-700">
                                    <Flame size={16} className="text-teal-600" />
                                    Estimasi CO₂e
                                </div>
                                <div className="text-2xl sm:text-3xl font-extrabold text-emerald-800 mt-2">
                                    {metrics.co2_avoided_kg?.toLocaleString('id-ID')} <span className="text-xs sm:text-sm font-semibold text-gray-500">kg</span>
                                </div>
                                <div className="text-xs text-gray-600 font-medium mt-1">
                                    Estimasi internal Replate
                                </div>
                            </div>

                            <div className="p-5 bg-gray-50 rounded-2xl border border-gray-200">
                                <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-gray-700">
                                    <Droplets size={16} className="text-blue-600" />
                                    Estimasi jejak air
                                </div>
                                <div className="text-2xl sm:text-3xl font-extrabold text-blue-800 mt-2">
                                    {(metrics.water_footprint_saved_liters / 1000)?.toFixed(1)} <span className="text-xs sm:text-sm font-semibold text-gray-500">kL</span>
                                </div>
                                <div className="text-xs text-gray-600 font-medium mt-1">
                                    {metrics.water_footprint_saved_liters?.toLocaleString('id-ID')} Liter Air
                                </div>
                            </div>

                            <div className="p-5 bg-gray-50 rounded-2xl border border-gray-200">
                                <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-gray-700">
                                    <Flame size={16} className="text-amber-600" />
                                    Gas Metana (CH₄)
                                </div>
                                <div className="text-2xl sm:text-3xl font-extrabold text-amber-800 mt-2">
                                    {metrics.methane_avoided_kg?.toLocaleString('id-ID')} <span className="text-xs sm:text-sm font-semibold text-gray-500">kg</span>
                                </div>
                                <div className="text-xs text-gray-600 font-medium mt-1">
                                    Estimasi metana
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Social & Economic Metrics */}
                    <div>
                        <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-gray-500 mb-4">
                            2. Manfaat Sosial & Ekonomi Warga
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div className="p-5 bg-gray-50 rounded-2xl border border-gray-200">
                                <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-gray-700">
                                    <HeartHandshake size={16} className="text-red-500" />
                                    Estimasi porsi setara konsumsi manusia
                                </div>
                                <div className="text-xl sm:text-2xl font-extrabold text-gray-900 mt-2">
                                    ~{metrics.meals_distributed?.toLocaleString('id-ID')} Porsi
                                </div>
                                <p className="text-xs text-gray-600 mt-1">Perkiraan dari berat pangan layak konsumsi, memakai asumsi 350 g per porsi.</p>
                            </div>

                            <div className="p-5 bg-gray-50 rounded-2xl border border-gray-200">
                                <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-gray-700">
                                    <Coins size={16} className="text-green-600" />
                                    Perputaran Ekonomi Sirkular
                                </div>
                                <div className="text-xl sm:text-2xl font-extrabold text-green-800 mt-2">
                                    Rp {metrics.economic_circular_value?.toLocaleString('id-ID')}
                                </div>
                                <p className="text-xs text-gray-600 mt-1">Nilai transaksi pangan terfasilitasi</p>
                            </div>

                            <div className="p-5 bg-gray-50 rounded-2xl border border-gray-200">
                                <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-gray-700">
                                    <Building2 size={16} className="text-indigo-600" />
                                    Akun warga & mitra terdaftar
                                </div>
                                <div className="text-xl sm:text-2xl font-extrabold text-indigo-800 mt-2">
                                    {globalImpact?.total_users || 0} Warga & {globalImpact?.total_partners || 0} Mitra
                                </div>
                                <p className="text-xs text-gray-600 mt-1">Jumlah saat ini, tidak dibatasi periode laporan.</p>
                            </div>
                        </div>
                    </div>

                    {/* Circular Flow Ratio Breakdown */}
                    <div>
                        <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-gray-500 mb-4">
                            3. Aliran Sirkularitas Material Pangan
                        </h3>
                        <div className="p-5 bg-gray-50 rounded-2xl border border-gray-200 space-y-4">
                            <div>
                                <div className="flex justify-between items-center text-sm font-bold mb-1.5">
                                    <span className="text-gray-800">Konsumsi Manusia (Jual, Barter, Donasi)</span>
                                    <span className="text-emerald-800">{metrics.human_consumption_kg} kg</span>
                                </div>
                                <div className="w-full bg-gray-200 h-3 rounded-full overflow-hidden">
                                    <div
                                        className="bg-emerald-600 h-full rounded-full"
                                        style={{
                                            width: `${metrics.total_food_rescued_kg > 0 ? (metrics.human_consumption_kg / metrics.total_food_rescued_kg) * 100 : 0}%`,
                                        }}
                                    />
                                </div>
                            </div>

                            <div>
                                <div className="flex justify-between items-center text-sm font-bold mb-1.5">
                                    <span className="text-gray-800">Alih Fungsi Pakan Ternak & Kompos Mitra</span>
                                    <span className="text-amber-800">{metrics.compost_feed_kg} kg</span>
                                </div>
                                <div className="w-full bg-gray-200 h-3 rounded-full overflow-hidden">
                                    <div
                                        className="bg-amber-500 h-full rounded-full"
                                        style={{
                                            width: `${metrics.total_food_rescued_kg > 0 ? (metrics.compost_feed_kg / metrics.total_food_rescued_kg) * 100 : 0}%`,
                                        }}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="pt-6 border-t border-gray-200 text-xs sm:text-sm text-gray-600 space-y-3">
                        <div className="font-bold text-gray-900 text-sm sm:text-base">
                            Asumsi perhitungan
                        </div>
                        <ul className="list-disc list-inside space-y-1.5 pl-1">
                            <li><strong className="text-gray-800">Status:</strong> {standards.framework}</li>
                            <li><strong className="text-gray-800">Faktor Emisi Karbon:</strong> {standards.emission_factor}</li>
                            <li><strong className="text-gray-800">Faktor estimasi metana:</strong> {standards.methane_factor}</li>
                            <li><strong className="text-gray-800">Jejak Air Virtual:</strong> {standards.water_factor}</li>
                        </ul>
                    </div>
                </div>
            </div>
        </NavbarLayout>
    );
}

