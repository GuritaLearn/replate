import { Link } from '@inertiajs/react';
import { ShieldCheck } from 'lucide-react';

export default function GuestLayout({ children }) {
    return (
        <div className="min-h-screen flex bg-gray-50">
            {/* Sisi Kiri: Branding Bersih & Tenang */}
            <div className="hidden lg:flex lg:w-5/12 bg-emerald-950 text-white relative flex-col justify-between p-12 xl:p-16 border-r border-emerald-900">
                {/* Header Logo */}
                <div>
                    <Link href="/" className="inline-flex items-center gap-2.5">
                        <img
                            src="/image/logo(2).png"
                            alt="Replate"
                            onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = '/image/logo.png';
                            }}
                            className="h-11 w-auto object-contain rounded-lg"
                        />
                    </Link>
                </div>

                {/* Pesan Utama Bersih & Elegan */}
                <div className="my-auto py-8 space-y-4 max-w-sm">
                    <h1 className="text-3xl sm:text-4xl font-black text-white leading-tight">
                        Makanan berlebih, <br />
                        bukan sampah.
                    </h1>
                    <p className="text-emerald-200/90 text-sm sm:text-base leading-relaxed">
                        Platform sirkular pangan desa. Selamatkan makanan layak santap di sekitarmu, barter hasil kebun, atau alihkan sisa organik ke mitra peternak dan kompos.
                    </p>
                </div>

                {/* Footer Kiri Minimalis */}
                <div className="pt-6 border-t border-emerald-900/80 flex items-center gap-2 text-xs text-emerald-400/80">
                    <ShieldCheck size={16} className="text-emerald-400 flex-shrink-0" />
                    <span>Terintegrasi bersama posko pangan desa</span>
                </div>
            </div>

            {/* Sisi Kanan: Form Auth yang Bersih & Fokus */}
            <div className="w-full lg:w-7/12 flex flex-col justify-center px-6 sm:px-10 lg:px-16 py-10 sm:py-14 bg-white overflow-y-auto">
                <div className="w-full max-w-xl mx-auto">
                    {/* Header Logo untuk Tampilan Mobile */}
                    <div className="lg:hidden flex items-center justify-between mb-8 pb-4 border-b border-gray-100">
                        <Link href="/">
                            <img
                                src="/image/logo(2).png"
                                alt="Replate"
                                onError={(e) => {
                                    e.currentTarget.onerror = null;
                                    e.currentTarget.src = '/image/logo.png';
                                }}
                                className="h-9 w-auto object-contain"
                            />
                        </Link>
                        <Link href="/" className="text-xs text-gray-500 hover:text-emerald-700 font-medium">
                            &larr; Kembali ke Beranda
                        </Link>
                    </div>

                    {children}

                    <p className="mt-10 text-center text-xs text-gray-400">
                        © 2026 Replate. Platform Mitigasi Food Waste Desa.
                    </p>
                </div>
            </div>
        </div>
    );
}