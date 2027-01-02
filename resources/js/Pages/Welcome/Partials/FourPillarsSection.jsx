import { useState } from 'react';
import { Link } from '@inertiajs/react';
import { ShoppingBasket, ArrowLeftRight, HeartHandshake, ArrowRight } from 'lucide-react';

export default function FourPillarsSection() {
    const [selectedIndex, setSelectedIndex] = useState(0);

    const actions = [
        {
            id: 'sell',
            title: 'Jual pangan berlebih',
            icon: ShoppingBasket,
            href: '/marketplace?mode=sell',
            ctaLabel: 'Lihat produk jual terjangkau',
            highlight: 'Harga otomatis turun 25% saat 75% durasi tayang terlewati agar makanan cepat terserap.',
            description: 'Pasang produk di marketplace dengan rekomendasi harga dan batas ketahanan kategori.',
        },
        {
            id: 'barter',
            title: 'Barter hasil bumi',
            icon: ArrowLeftRight,
            href: '/marketplace?mode=barter',
            ctaLabel: 'Jelajahi produk barter',
            highlight: 'Tukar hasil panen atau olahan rumah langsung dengan tetangga desa lewat fitur tawaran dan chat.',
            description: 'Ajukan barang yang ingin ditukar. Penjual dapat menerima atau menolak tawaran langsung.',
        },
        {
            id: 'donate',
            title: 'Klaim donasi',
            icon: HeartHandshake,
            href: '/marketplace?mode=donate',
            ctaLabel: 'Lihat donasi tersedia',
            highlight: 'Dibatasi maksimal 2 klaim per akun per hari agar pembagian donasi pangan tetap merata.',
            description: 'Produk berstatus donasi dapat diklaim lewat marketplace. RePoin dicatat setelah serah terima selesai.',
        },
    ];

    const activeItem = actions[selectedIndex];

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
                    Klik salah satu jalur di bawah untuk melihat mekanisme dan langsung menuju katalog terkait.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {actions.map((item, idx) => {
                    const Icon = item.icon;
                    const isSelected = selectedIndex === idx;
                    return (
                        <button
                            key={item.id}
                            type="button"
                            onClick={() => setSelectedIndex(idx)}
                            className={`text-left rounded-2xl border p-6 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 ${
                                isSelected
                                    ? 'bg-emerald-50/70 border-emerald-700 shadow-2xs'
                                    : 'bg-white border-gray-200 hover:border-gray-300'
                            }`}
                        >
                            <div className="flex items-center gap-3 mb-3">
                                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                                    isSelected ? 'bg-emerald-700 text-white' : 'bg-emerald-50 text-emerald-800'
                                }`}>
                                    <Icon size={18} aria-hidden="true" />
                                </div>
                                <h3 className="text-base sm:text-lg font-bold text-gray-900">
                                    {item.title}
                                </h3>
                            </div>
                            <p className="text-sm text-gray-700 leading-relaxed">
                                {item.description}
                            </p>
                        </button>
                    );
                })}
            </div>

            <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">{activeItem.title}</p>
                    <p className="text-sm text-gray-800 mt-1">{activeItem.highlight}</p>
                </div>
                <Link
                    href={activeItem.href}
                    className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-bold rounded-xl transition shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
                >
                    <span>{activeItem.ctaLabel}</span>
                    <ArrowRight size={15} aria-hidden="true" />
                </Link>
            </div>
        </section>
    );
}
