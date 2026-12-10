import { Link } from '@inertiajs/react';

export default function GuestLayout({ children }) {
    return (
        <div className="min-h-screen flex bg-gray-50">
            <div className="hidden lg:flex lg:w-5/12 bg-emerald-950 text-white relative flex-col justify-between p-12 xl:p-16 border-r border-emerald-900">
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

                <div className="my-auto py-8 space-y-4 max-w-sm">
                    <h1 className="text-3xl sm:text-4xl font-black text-white leading-tight">
                        Makanan berlebih, <br />
                        bukan sampah.
                    </h1>
                    <p className="text-emerald-200/90 text-sm sm:text-base leading-relaxed">
                        Replate mempertemukan warga dengan makanan berlebih di lingkungan sekitar.
                    </p>
                </div>
            </div>

            <div className="w-full lg:w-7/12 flex flex-col justify-center px-6 sm:px-10 lg:px-16 py-10 sm:py-14 bg-white overflow-y-auto">
                <div className="w-full max-w-xl mx-auto">
                    <div className="lg:hidden flex items-center justify-between mb-8 pb-4 border-b border-gray-100">
                        <Link href="/" className="inline-flex min-h-[44px] items-center px-1">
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
                        <Link href="/" className="inline-flex min-h-[44px] items-center px-2 text-sm text-gray-600 hover:text-emerald-700 font-medium">
                            &larr; Kembali ke Beranda
                        </Link>
                    </div>

                    {children}

                    <p className="mt-10 text-center text-xs text-gray-500">
                        © 2026 Replate.
                    </p>
                </div>
            </div>
        </div>
    );
}