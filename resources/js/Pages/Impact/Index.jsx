import { Head, Link } from '@inertiajs/react';
import NavbarLayout from '@/Layouts/NavbarLayout';
import {
    Leaf,
    Scale,
    ArrowLeftRight,
    ShoppingBasket,
    Users,
    TrendingUp,
    Building,
    FileText,
} from 'lucide-react';

function StatWidget({ title, value, unit, subtitle, icon: Icon }) {
    return (
        <div className="bg-white rounded-xl border border-gray-200 p-5 flex flex-col justify-between">
            <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                    <span className="text-sm font-semibold text-gray-700">
                        {title}
                    </span>
                    <Icon size={20} className="text-emerald-800 flex-shrink-0" aria-hidden="true" />
                </div>
                <div className="flex items-baseline gap-1.5 flex-wrap">
                    <span className="text-2xl sm:text-3xl font-bold text-gray-950 tracking-tight">
                        {value}
                    </span>
                    {unit && (
                        <span className="text-sm font-semibold text-gray-700">
                            {unit}
                        </span>
                    )}
                </div>
            </div>
            {subtitle && (
                <p className="text-sm text-gray-700 mt-3 pt-3 border-t border-gray-200 leading-relaxed">
                    {subtitle}
                </p>
            )}
        </div>
    );
}

function ImpactContent({ impact, topContributors = [] }) {
    const categories = impact?.categories ?? {};
    const modes = impact?.modes ?? {};
    const villages = impact?.villages ?? [];
    const hasCategoryData = Object.values(categories).some((category) => category.transactions > 0);

    const categoryNames = {
        siap_santap: 'Makanan Siap Santap',
        roti_kue: 'Roti & Kue',
        makanan_kemasan: 'Makanan Kemasan',
        sayur: 'Sayur',
        buah: 'Buah',
        daging_ikan_telur: 'Daging, Ikan & Telur',
        bahan_pokok: 'Bahan Pokok & Bahan Mentah Lainnya',
        produk_olahan: 'Produk Olahan UMKM',
        olahan_umkm: 'Produk Olahan UMKM',
        pakan_kompos: 'Sisa Organik untuk Pakan atau Kompos',
        sisa_organik: 'Sisa Organik untuk Pakan atau Kompos',
        mentah: 'Bahan Pokok & Bahan Mentah Lainnya',
        olahan: 'Produk Olahan UMKM',
        hasil_bumi: 'Sayur & Buah',
    };

    return (
        <div className="w-full space-y-8 md:space-y-10 py-6 sm:py-8">
            <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5 border-b border-gray-200 pb-6">
                <div className="max-w-3xl">
                    <p className="text-sm font-semibold text-emerald-800 mb-2">Rekap transaksi selesai</p>
                    <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-gray-950 tracking-tight">
                        Dampak Replate
                    </h1>
                    <p className="text-sm sm:text-base text-gray-700 mt-3 leading-relaxed">
                        Berat pangan dihitung dari catatan transaksi. Angka CO₂e dan porsi merupakan estimasi, bukan hasil pengukuran lapangan.
                    </p>
                </div>
                <Link
                    href="/impact/report"
                    className="inline-flex min-h-11 items-center justify-center gap-2 px-4 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-bold rounded-lg transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
                >
                    <FileText size={17} aria-hidden="true" /> Buka laporan
                </Link>
            </header>

            {impact?.transactions_missing_weight_snapshot > 0 && (
                <aside className="p-4 bg-amber-50 border border-amber-300 rounded-xl text-sm text-amber-950">
                    <strong>Data berat belum lengkap.</strong>{' '}
                    {impact.transactions_missing_weight_snapshot.toLocaleString('id-ID')} transaksi selesai tidak memiliki snapshot berat dan tidak masuk dalam metrik berat maupun estimasi turunannya.
                </aside>
            )}

            {/* 4 Key Performance Metrics */}
            <div>
                <div className="mb-4">
                    <h2 className="text-lg sm:text-xl font-extrabold text-gray-950 tracking-tight">
                        Ringkasan transaksi
                    </h2>
                    <p className="text-xs sm:text-sm text-gray-600 mt-1">
                        Nilai dan berat dihitung dari transaksi selesai. Jumlah akun mencakup akun warga dan mitra yang terdaftar.
                    </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                    <StatWidget
                        title="Berat pangan pada transaksi selesai"
                        value={impact?.total_weight_kg ?? 0}
                        unit="kg"
                        subtitle={`≈ ${(impact?.total_meals_saved ?? 0).toLocaleString('id-ID')} porsi setara konsumsi manusia`}
                        icon={Scale}
                    />
                    <StatWidget
                        title="Estimasi CO₂e"
                        value={impact?.total_co2_kg ?? 0}
                        unit="kg CO₂e"
                        subtitle="Faktor hitung internal Replate, bukan pengukuran lapangan"
                        icon={Leaf}
                    />
                    <StatWidget
                        title="Nilai transaksi selesai"
                        value={`Rp ${(impact?.total_economic_value ?? 0).toLocaleString('id-ID')}`}
                        subtitle={`${impact?.total_completed_tx ?? 0} transaksi berhasil diselesaikan`}
                        icon={TrendingUp}
                    />
                    <StatWidget
                        title="Akun warga dan mitra"
                        value={(impact?.total_users ?? 0) + (impact?.total_partners ?? 0)}
                        unit="Akun"
                        subtitle={`${impact?.total_partners ?? 0} akun mitra`}
                        icon={Users}
                    />
                </div>
            </div>

            {/* 2-Column: Category Breakdown & 4 Modes */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Category Breakdown */}
                <section aria-labelledby="category-breakdown" className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-7 flex flex-col justify-between">
                    <div>
                        <div className="flex items-center gap-2.5 mb-1.5">
                            <ShoppingBasket size={20} className="text-emerald-800 flex-shrink-0" aria-hidden="true" />
                            <h2 id="category-breakdown" className="text-base sm:text-lg font-extrabold text-gray-950">
                                Berat transaksi per kategori
                            </h2>
                        </div>
                        <p className="text-xs sm:text-sm text-gray-600 mb-6">
                            Bagian berat tercatat dari seluruh transaksi selesai.
                        </p>

                        <div className="space-y-5">
                            {hasCategoryData ? (
                                Object.entries(categories).map(([catKey, catData]) => (
                                    <div key={catKey} className="space-y-1.5">
                                        <div className="flex justify-between items-center text-xs sm:text-sm font-bold">
                                            <span className="text-gray-800">{categoryNames[catKey] ?? catKey}</span>
                                            <span className="text-gray-900 font-extrabold">{catData.weight_kg} kg <span className="text-gray-500 font-semibold">({catData.percentage}%)</span></span>
                                        </div>
                                        <div
                                            className="w-full bg-gray-100 h-2.5 rounded-sm overflow-hidden"
                                            role="meter"
                                            aria-label={`Proporsi ${categoryNames[catKey] ?? catKey}`}
                                            aria-valuemin={0}
                                            aria-valuemax={100}
                                            aria-valuenow={Math.min(100, Math.max(0, Number(catData.percentage) || 0))}
                                        >
                                            <div
                                                className="h-full bg-emerald-700"
                                                style={{ width: `${Math.min(100, Math.max(0, Number(catData.percentage) || 0))}%` }}
                                            />
                                        </div>
                                        <span className="text-xs text-gray-500 block font-medium">{catData.transactions} transaksi selesai</span>
                                    </div>
                                ))
                            ) : (
                                <p className="text-sm text-gray-700 py-6">Belum ada transaksi selesai untuk ditampilkan per kategori.</p>
                            )}
                        </div>
                    </div>
                </section>

                {/* 4 Circular Modes */}
                <section aria-labelledby="transaction-modes" className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-7">
                    <div>
                        <div className="flex items-center gap-2.5 mb-1.5">
                            <ArrowLeftRight size={20} className="text-emerald-800 flex-shrink-0" aria-hidden="true" />
                            <h2 id="transaction-modes" className="text-base sm:text-lg font-extrabold text-gray-950">
                                Transaksi menurut cara pemanfaatan
                            </h2>
                        </div>
                        <p className="text-xs sm:text-sm text-gray-700 mb-4">
                            Jumlah transaksi selesai yang tercatat pada setiap jalur.
                        </p>

                        <dl className="divide-y divide-gray-200 border-y border-gray-200">
                            {[
                                ['sale', 'Jual beli'],
                                ['barter', 'Barter'],
                                ['donation', 'Donasi'],
                                ['partner_transfer', 'Pengalihan ke mitra'],
                            ].map(([key, label]) => (
                                <div key={key} className="flex items-center justify-between gap-4 py-3">
                                    <dt className="text-sm font-medium text-gray-800">{label}</dt>
                                    <dd className="flex items-center gap-1 text-sm font-bold tabular-nums text-emerald-950">
                                        {modes[key]?.count ?? 0}
                                        <span className="font-medium text-gray-700">transaksi</span>
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </div>
                </section>
            </div>

            {/* Sebaran Data per Desa */}
            <section aria-labelledby="village-breakdown" className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-7">
                <div className="flex items-center gap-2.5 mb-1.5">
                    <Building size={20} className="text-emerald-800 flex-shrink-0" aria-hidden="true" />
                    <h2 id="village-breakdown" className="text-base sm:text-lg md:text-xl font-extrabold text-gray-950">
                        Berat Transaksi Menurut Desa
                    </h2>
                </div>
                <p className="text-xs sm:text-sm text-gray-600 mb-6">
                    Berat transaksi selesai dikelompokkan menurut desa asal produk.
                </p>

                {villages.length > 0 ? (
                    <ol className="divide-y divide-gray-200 border-y border-gray-200">
                        {villages.map((v, idx) => (
                            <li key={JSON.stringify([v.kecamatan, v.desa])} className="py-4 flex items-center justify-between gap-4">
                                <div className="flex min-w-0 items-center gap-3.5">
                                    <span className="w-7 h-7 shrink-0 rounded-full bg-emerald-100 text-emerald-950 font-bold text-xs sm:text-sm flex items-center justify-center">
                                        {idx + 1}
                                    </span>
                                    <div className="min-w-0">
                                        <p className="font-bold text-gray-950 text-sm sm:text-base">{v.desa}</p>
                                        <p className="text-xs text-gray-700 mt-0.5">
                                            {v.kecamatan ? `Kec. ${v.kecamatan} · ` : ''}{v.count} transaksi selesai
                                        </p>
                                    </div>
                                </div>
                                <span className="shrink-0 font-bold text-emerald-950 text-sm sm:text-base tabular-nums">
                                    {v.weight_kg} kg
                                </span>
                            </li>
                        ))}
                    </ol>
                ) : (
                    <p className="text-sm text-gray-700 py-6">Belum ada transaksi selesai dengan data desa.</p>
                )}
            </section>

            <section aria-labelledby="calculation-notes" className="border-t border-gray-300 pt-6">
                <h2 id="calculation-notes" className="text-base font-extrabold text-gray-950">
                    Cara membaca angka
                </h2>
                <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-5">
                    <div>
                        <h3 className="text-sm font-bold text-gray-900">Berat pangan</h3>
                        <p className="mt-1 text-sm leading-relaxed text-gray-700">
                            Dijumlahkan dari berat yang tercatat pada transaksi selesai. Transaksi tanpa catatan berat tidak masuk ke perhitungan berat.
                        </p>
                    </div>
                    <div>
                        <h3 className="text-sm font-bold text-gray-900">Estimasi CO₂e</h3>
                        <p className="mt-1 text-sm leading-relaxed text-gray-700">
                            Dihitung memakai faktor internal Replate. Angka ini bukan pengukuran emisi di lapangan.
                        </p>
                    </div>
                    <div>
                        <h3 className="text-sm font-bold text-gray-900">Setara porsi</h3>
                        <p className="mt-1 text-sm leading-relaxed text-gray-700">
                            Dihitung dari transaksi produk layak konsumsi atau layak olah dengan asumsi berat per porsi.
                        </p>
                    </div>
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
