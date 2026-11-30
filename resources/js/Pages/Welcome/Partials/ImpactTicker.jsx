import { Scale, Wind, RefreshCw, Users } from 'lucide-react';

export default function ImpactTicker({ stats }) {
    const metrics = [
        {
            icon: Scale,
            value: `${stats.weightKg} kg`,
            label: 'Pangan Diselamatkan',
            sublabel: `Setara ${stats.meals} porsi makan layak santap`,
        },
        {
            icon: Wind,
            value: `${stats.co2Kg} kg`,
            label: 'Emisi Metana Dicegah',
            sublabel: 'Reduksi gas rumah kaca berbahaya di TPA',
        },
        {
            icon: RefreshCw,
            value: stats.completedTx,
            label: 'Transaksi Sirkular Selesai',
            sublabel: 'Melalui jalur jual murah, barter, dan donasi',
        },
        {
            icon: Users,
            value: stats.totalUsers,
            label: 'Warga & Mitra Terintegrasi',
            sublabel: 'Rumah tangga, warung, petani, dan BUMDes',
        },
    ];

    return (
        <section className="bg-stone-50/70 border-b border-stone-200/80 py-12 sm:py-14">
            <div className="max-w-[1400px] mx-auto px-6 sm:px-8 lg:px-12">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
                    {metrics.map((item, idx) => {
                        const Icon = item.icon;
                        return (
                            <div
                                key={idx}
                                className="bg-white rounded-2xl p-6 border border-gray-200 shadow-2xs flex items-center justify-between gap-4 hover:border-gray-300 transition-colors"
                            >
                                <div className="min-w-0 flex-1">
                                    <span className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight block">
                                        {item.value}
                                    </span>
                                    <span className="text-xs sm:text-sm font-bold text-gray-800 mt-1 block">
                                        {item.label}
                                    </span>
                                    <span className="text-[11px] text-gray-500 mt-1 block leading-relaxed line-clamp-2">
                                        {item.sublabel}
                                    </span>
                                </div>
                                <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-100 flex items-center justify-center flex-shrink-0">
                                    <Icon size={22} />
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
