import { Link } from '@inertiajs/react';

export default function Footer() {
    return (
        <footer className="bg-gray-900 text-white border-t border-gray-800">
            <div className="max-w-[1400px] mx-auto px-6 sm:px-8 lg:px-12 py-16">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-8 mb-10">
                    <div className="max-w-md">
                        <Link href="/">
                            <img
                                src="/image/logo(2).png"
                                alt="Replate"
                                onError={(e) => {
                                    e.currentTarget.onerror = null;
                                    e.currentTarget.src = '/image/logo.png';
                                }}
                                className="h-10 rounded-lg object-contain mb-4"
                            />
                        </Link>
                        <p className="text-sm text-gray-300 max-w-sm leading-relaxed">
                            Replate adalah marketplace untuk membeli, menawarkan, membarter, atau mendonasikan pangan berlebih.
                        </p>
                    </div>
                    <nav aria-label="Tautan Replate">
                        <p className="text-sm font-bold text-white mb-4 uppercase tracking-wider">Eksplorasi</p>
                        <div className="space-y-2.5 text-sm text-gray-300">
                            <Link href="/marketplace" className="block hover:text-green-400 transition">Marketplace Pangan</Link>
                            <Link href="/impact" className="block hover:text-green-400 transition">Portal Dampak Desa</Link>
                            <Link href="/impact/report" className="block hover:text-green-400 transition">Laporan Dampak</Link>
                            <Link href="/faq" className="block hover:text-green-400 transition">Pusat Bantuan & FAQ</Link>
                        </div>
                    </nav>
                </div>
                <div className="border-t border-gray-800 pt-6 text-center text-xs text-gray-400">
                    © 2026 Replate. Marketplace pangan berlebih di Banyuwangi.
                </div>
            </div>
        </footer>
    );
}
