import { ShoppingBasket, ArrowLeftRight, HeartHandshake } from 'lucide-react';

export default function FourPillarsSection() {
    const actions = [
        {
            title: 'Jual pangan berlebih',
            icon: ShoppingBasket,
            description: 'Pasang produk di marketplace. Jika belum terjual, harga turun 25% setelah 75% durasi tayang terlewati.',
        },
        {
            title: 'Barter hasil bumi',
            icon: ArrowLeftRight,
            description: 'Ajukan barang yang ingin ditukar. Penjual dapat menerima atau menolak tawaran dan membahasnya lewat chat.',
        },
        {
            title: 'Klaim donasi',
            icon: HeartHandshake,
            description: 'Produk berstatus donasi dapat diklaim melalui marketplace (maksimal 2 klaim per hari). RePoin dicatat sebagai reputasi setelah transaksi selesai.',
        },
    ];

    return (
        <section className="max-w-[1400px] mx-auto px-6 sm:px-8 lg:px-12 py-16 sm:py-20 border-b border-gray-200">
            <div className="max-w-3xl text-left mb-10 sm:mb-12">
                <p className="text-xs sm:text-sm font-bold uppercase tracking-wider text-emerald-800 mb-2">
                    Jual, barter, atau donasi
                </p>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-gray-900 tracking-tight leading-tight">
                    Pilih cara yang sesuai untuk pangan berlebih
                </h2>
                <p className="text-xs sm:text-sm text-gray-600 mt-2 leading-relaxed">
                    Temukan produk di marketplace, ajukan barter, atau klaim donasi yang tersedia.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-7">
                {actions.map((item) => {
                    const Icon = item.icon;
                    return (
                        <div
                            key={item.title}
                            className="border-t border-gray-200 pt-5"
                        >
                            <div className="flex items-center gap-3 mb-3">
                                <Icon size={20} className="text-emerald-700" aria-hidden="true" />
                                <h3 className="text-base sm:text-lg font-bold text-gray-900">
                                    {item.title}
                                </h3>
                            </div>
                            <p className="text-sm text-gray-600 leading-relaxed">
                                {item.description}
                            </p>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}
