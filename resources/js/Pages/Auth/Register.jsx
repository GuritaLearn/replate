import { useState } from 'react';
import InputError from '@/Components/InputError';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { Eye, EyeOff, MapPin, Loader2, CheckCircle2, AlertCircle, User, Mail, Phone, Home, Lock, UserPlus } from 'lucide-react';

function normalizeRegionName(value) {
    return String(value || '')
        .replace(/^(desa|kelurahan|kecamatan)\s+/i, '')
        .trim()
        .toLocaleLowerCase('id-ID');
}

export default function Register({ banyuwangiRegions = {} }) {
    const [showPassword, setShowPassword] = useState(false);
    const [showPasswordConfirmation, setShowPasswordConfirmation] = useState(false);

    // State deteksi lokasi GPS otomatis
    const [detectingLocation, setDetectingLocation] = useState(false);
    const [locationSuccess, setLocationSuccess] = useState('');
    const [locationError, setLocationError] = useState('');

    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        desa: '',
        kecamatan: '',
        address: '',
        whatsapp_number: '',
    });

    const handleDetectLocation = () => {
        if (!navigator.geolocation) {
            setLocationError('Browser Anda tidak mendukung deteksi lokasi otomatis.');
            return;
        }

        setDetectingLocation(true);
        setLocationError('');
        setLocationSuccess('');

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                try {
                    const { latitude, longitude } = position.coords;
                    const res = await fetch(
                        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`,
                        {
                            headers: {
                                'Accept-Language': 'id',
                            },
                        }
                    );

                    if (!res.ok) throw new Error('Gagal mengambil data wilayah.');
                    const result = await res.json();
                    const addr = result.address || {};

                    const districtNames = Object.keys(banyuwangiRegions);
                    const rawDistrict = addr.city_district || addr.district || addr.municipality || addr.town || '';
                    const rawVillage = addr.village || addr.suburb || addr.quarter || addr.neighbourhood || addr.hamlet || '';
                    const matchedDistrict = districtNames.find(
                        (district) => normalizeRegionName(district) === normalizeRegionName(rawDistrict)
                    );
                    const matchingVillages = Object.entries(banyuwangiRegions)
                        .flatMap(([kecamatan, villages]) => villages
                            .filter((desa) => normalizeRegionName(desa) === normalizeRegionName(rawVillage))
                            .map((desa) => ({ desa, kecamatan })));
                    const matchedVillage = matchedDistrict
                        ? matchingVillages.find((location) => location.kecamatan === matchedDistrict)
                        : matchingVillages.length === 1 ? matchingVillages[0] : null;
                    const detectedDesa = matchedVillage?.desa || '';
                    const detectedKecamatan = matchedDistrict || matchedVillage?.kecamatan || '';

                    // Ekstraksi alamat jalan / dusun
                    const street = addr.road || addr.pedestrian || '';
                    const houseNo = addr.house_number ? `No. ${addr.house_number}` : '';
                    const hamlet = addr.hamlet || addr.neighbourhood ? `Dusun ${addr.hamlet || addr.neighbourhood}` : '';
                    const roadPart = [street, houseNo, hamlet].filter(Boolean).join(', ');
                    const fullAddr = roadPart || result.display_name?.split(',').slice(0, 3).join(',') || '';

                    setData((prev) => {
                        const nextKecamatan = detectedKecamatan || prev.kecamatan;
                        return {
                            ...prev,
                            desa: detectedDesa || (detectedKecamatan && detectedKecamatan !== prev.kecamatan ? '' : prev.desa),
                            kecamatan: nextKecamatan,
                            address: fullAddr || prev.address,
                        };
                    });

                    if (detectedDesa) {
                        setLocationSuccess(
                            `Terdeteksi: Desa ${detectedDesa}, Kec. ${detectedKecamatan}. Periksa kembali lokasi sebelum melanjutkan.`
                        );
                    } else {
                        setLocationSuccess('Koordinat terbaca, tetapi wilayah Banyuwangi belum cocok. Pilih kecamatan dan desa secara manual.');
                    }
                } catch {
                    setLocationError('Gagal membaca nama wilayah dari jaringan. Pilih kecamatan dan desa atau kelurahan secara manual.');
                } finally {
                    setDetectingLocation(false);
                }
            },
            (err) => {
                setDetectingLocation(false);
                if (err.code === err.PERMISSION_DENIED) {
                    setLocationError('Izin akses lokasi ditolak. Pilih kecamatan dan desa atau kelurahan, lalu isi alamat secara manual.');
                } else {
                    setLocationError('Lokasi tidak terjangkau. Pilih kecamatan dan desa atau kelurahan secara manual.');
                }
            },
            { timeout: 10000, enableHighAccuracy: true }
        );
    };

    const submit = (e) => {
        e.preventDefault();

        post(route('register'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <GuestLayout>
            <Head title="Daftar akun" />

            <div className="mb-7">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
                    Daftar akun
                </h2>
                <p className="text-sm text-gray-500 mt-2">
                    Buat akun dengan email dan pilih lokasi tempat tinggalmu di Banyuwangi.
                </p>
            </div>

            <form onSubmit={submit} className="space-y-5">
                <div className="space-y-4">
                    <h3 className="text-sm font-semibold text-gray-900">Data diri dan kontak</h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="register-name" className="block text-sm font-medium text-gray-700 mb-1.5">
                                Nama lengkap <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                                    <User size={16} />
                                </div>
                                <input
                                    id="register-name"
                                    type="text"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    className="w-full min-h-[44px] pl-10 pr-3.5 py-2.5 border border-gray-500 rounded-xl text-sm focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 transition placeholder-gray-500"
                                    placeholder="Nama lengkap"
                                    autoComplete="name"
                                    autoFocus
                                    required
                                />
                            </div>
                            <InputError message={errors.name} className="mt-1" />
                        </div>

                        <div>
                            <label htmlFor="register-email" className="block text-sm font-medium text-gray-700 mb-1.5">
                                Alamat email <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                                    <Mail size={16} />
                                </div>
                                <input
                                    id="register-email"
                                    type="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    className="w-full min-h-[44px] pl-10 pr-3.5 py-2.5 border border-gray-500 rounded-xl text-sm focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 transition placeholder-gray-500"
                                    placeholder="nama@email.com"
                                    autoComplete="username"
                                    required
                                />
                            </div>
                            <InputError message={errors.email} className="mt-1" />
                        </div>
                    </div>

                    <div>
                        <label htmlFor="register-whatsapp" className="block text-sm font-medium text-gray-700 mb-1.5">
                            Nomor WhatsApp <span className="text-gray-500 font-normal">(untuk mengatur pengambilan)</span>
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                                <Phone size={16} />
                            </div>
                            <input
                                id="register-whatsapp"
                                type="tel"
                                value={data.whatsapp_number}
                                onChange={(e) => setData('whatsapp_number', e.target.value)}
                                className="w-full min-h-[44px] pl-10 pr-3.5 py-2.5 border border-gray-500 rounded-xl text-sm focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 transition placeholder-gray-500"
                                placeholder="08xxxxxxxxxx"
                            />
                        </div>
                        <InputError message={errors.whatsapp_number} className="mt-1" />
                    </div>
                </div>

                <div className="p-4 sm:p-5 bg-stone-50 rounded-2xl border border-stone-200 space-y-3.5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div className="flex items-center gap-2 text-stone-900 font-semibold text-sm">
                            <MapPin size={16} className="text-emerald-700" />
                            <h3>Lokasi tempat tinggal</h3>
                        </div>
                        <button
                            type="button"
                            onClick={handleDetectLocation}
                            disabled={detectingLocation}
                            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 px-3 py-2 bg-white text-emerald-800 hover:bg-emerald-50 border border-stone-500 rounded-lg text-sm font-semibold transition disabled:opacity-50 shadow-2xs"
                        >
                            {detectingLocation ? (
                                <>
                                    <Loader2 size={13} className="animate-spin text-emerald-700" />
                                    <span>Mencari GPS...</span>
                                </>
                            ) : (
                                <>
                                    <MapPin size={13} className="text-emerald-700" />
                                    <span>Deteksi Lokasi GPS</span>
                                </>
                            )}
                        </button>
                    </div>

                    <p className="text-sm text-stone-600 leading-relaxed">
                        Pilih kecamatan dan desa atau kelurahan, lalu isi alamat untuk pengambilan.
                    </p>

                    {locationSuccess && (
                        <div className="flex items-center gap-2 p-2.5 bg-emerald-100/90 text-emerald-900 rounded-xl text-xs font-medium border border-emerald-200">
                            <CheckCircle2 size={15} className="text-emerald-700 flex-shrink-0" />
                            <span>{locationSuccess}</span>
                        </div>
                    )}
                    {locationError && (
                        <div className="flex items-center gap-2 p-2.5 bg-amber-50 text-amber-900 border border-amber-200 rounded-xl text-xs font-medium">
                            <AlertCircle size={15} className="text-amber-700 flex-shrink-0" />
                            <span>{locationError}</span>
                        </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                        <div>
                            <label htmlFor="register-kecamatan" className="block text-xs font-semibold text-stone-700 mb-1">
                                Kecamatan <span className="text-red-500">*</span>
                            </label>
                            <select
                                id="register-kecamatan"
                                value={data.kecamatan}
                                onChange={(e) => setData((prev) => ({ ...prev, kecamatan: e.target.value, desa: '' }))}
                                className="w-full min-h-[44px] bg-white px-3 py-2 border border-gray-500 rounded-xl text-sm focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 transition"
                                required
                            >
                                <option value="">Pilih kecamatan</option>
                                {Object.keys(banyuwangiRegions).map((kecamatan) => (
                                    <option key={kecamatan} value={kecamatan}>{kecamatan}</option>
                                ))}
                            </select>
                            <InputError message={errors.kecamatan} className="mt-1" />
                        </div>
                        <div>
                            <label htmlFor="register-desa" className="block text-xs font-semibold text-stone-700 mb-1">
                                Desa / Kelurahan <span className="text-red-500">*</span>
                            </label>
                            <select
                                id="register-desa"
                                value={data.desa}
                                onChange={(e) => setData('desa', e.target.value)}
                                disabled={!data.kecamatan}
                                className="w-full min-h-[44px] bg-white px-3 py-2 border border-gray-500 rounded-xl text-sm focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 transition disabled:bg-stone-100"
                                required
                            >
                                <option value="">Pilih desa atau kelurahan</option>
                                {(banyuwangiRegions[data.kecamatan] || []).map((desa) => (
                                    <option key={desa} value={desa}>{desa}</option>
                                ))}
                            </select>
                            <InputError message={errors.desa} className="mt-1" />
                        </div>
                    </div>

                    <div>
                        <label htmlFor="register-address" className="block text-sm font-medium text-stone-700 mb-1">
                            Alamat rumah, dusun, RT/RW <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-stone-400">
                                <Home size={15} />
                            </div>
                            <input
                                id="register-address"
                                type="text"
                                value={data.address}
                                onChange={(e) => setData('address', e.target.value)}
                                className="w-full min-h-[44px] bg-white pl-9 pr-3 py-2 border border-gray-500 rounded-xl text-sm focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 transition placeholder-gray-500"
                                placeholder="Contoh: Dusun Krajan RT 02/RW 01, depan pos ronda"
                                required
                            />
                        </div>
                        <InputError message={errors.address} className="mt-1" />
                    </div>
                </div>

                <div className="space-y-4">
                    <h3 className="text-sm font-semibold text-gray-900">Keamanan akun</h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="register-password" className="block text-sm font-medium text-gray-700 mb-1.5">
                                Kata sandi <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                                    <Lock size={16} />
                                </div>
                                <input
                                    id="register-password"
                                    type={showPassword ? 'text' : 'password'}
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    className="w-full min-h-[44px] pl-10 pr-12 py-2.5 border border-gray-500 rounded-xl text-sm focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 transition placeholder-gray-500"
                                    placeholder="Min. 8 karakter"
                                    autoComplete="new-password"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-1 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center text-gray-500 hover:text-gray-700"
                                    aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                                >
                                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                            <InputError message={errors.password} className="mt-1" />
                        </div>

                        <div>
                            <label htmlFor="register-password-confirmation" className="block text-sm font-medium text-gray-700 mb-1.5">
                                Konfirmasi kata sandi <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                                    <Lock size={16} />
                                </div>
                                <input
                                    id="register-password-confirmation"
                                    type={showPasswordConfirmation ? 'text' : 'password'}
                                    value={data.password_confirmation}
                                    onChange={(e) => setData('password_confirmation', e.target.value)}
                                    className="w-full min-h-[44px] pl-10 pr-12 py-2.5 border border-gray-500 rounded-xl text-sm focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 transition placeholder-gray-500"
                                    placeholder="Ulangi sandi"
                                    autoComplete="new-password"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPasswordConfirmation(!showPasswordConfirmation)}
                                    className="absolute right-1 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center text-gray-500 hover:text-gray-700"
                                    aria-label={showPasswordConfirmation ? 'Sembunyikan konfirmasi kata sandi' : 'Lihat konfirmasi kata sandi'}
                                >
                                    {showPasswordConfirmation ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                            <InputError message={errors.password_confirmation} className="mt-1" />
                        </div>
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={processing}
                    className="w-full mt-2 py-3 bg-emerald-700 text-white font-bold rounded-xl hover:bg-emerald-800 transition active:scale-[0.98] shadow-xs disabled:opacity-50 flex items-center justify-center gap-2"
                >
                    <UserPlus size={18} />
                    <span>{processing ? 'Mendaftarkan akun...' : 'Buat akun'}</span>
                </button>

                <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-gray-200" />
                    </div>
                    <div className="relative flex justify-center text-xs">
                        <span className="bg-white px-3 text-gray-500 font-medium">
                            Atau
                        </span>
                    </div>
                </div>

                <a
                    href={route('auth.google')}
                    className="flex min-h-[44px] w-full items-center justify-center gap-3 px-4 py-2.5 border border-gray-500 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50 hover:border-gray-600 transition shadow-xs"
                >
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                        <path
                            fill="#4285F4"
                            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        />
                        <path
                            fill="#34A853"
                            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        />
                        <path
                            fill="#FBBC05"
                            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                        />
                        <path
                            fill="#EA4335"
                            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                        />
                    </svg>
                    <span>Daftar dengan Akun Google</span>
                </a>

                <p className="text-center text-sm text-gray-500 pt-3">
                    Sudah punya akun warga?{' '}
                    <Link href={route('login')} className="inline-flex min-h-[44px] items-center px-1 text-emerald-700 font-semibold hover:underline">
                        Masuk ke akunmu
                    </Link>
                </p>
            </form>
        </GuestLayout>
    );
}