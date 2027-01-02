import { useState } from 'react';
import { useForm, usePage } from '@inertiajs/react';
import UserAvatar from '@/Components/ui/UserAvatar';
import { Camera, Trash2 } from 'lucide-react';

export default function UpdateProfileInformationForm({ mustVerifyEmail, status, banyuwangiRegions = {}, className = '' }) {
    const user = usePage().props.auth.user;
    const [photoPreview, setPhotoPreview] = useState(null);

    const { data, setData, post, errors, processing } = useForm({
        _method: 'patch',
        name: user.name,
        email: user.email,
        whatsapp_number: user.whatsapp_number || '',
        desa: user.desa || '',
        kecamatan: user.kecamatan || '',
        address: user.address || '',
        profile_photo: null,
        remove_profile_photo: false,
    });

    const displayedPhoto = photoPreview ?? (data.remove_profile_photo ? null : user.profile_photo);

    function handlePhotoChange(e) {
        const file = e.target.files?.[0];
        if (!file) return;
        setPhotoPreview(URL.createObjectURL(file));
        setData((prev) => ({
            ...prev,
            profile_photo: file,
            remove_profile_photo: false,
        }));
    }

    function handleRemovePhoto() {
        setPhotoPreview(null);
        setData((prev) => ({
            ...prev,
            profile_photo: null,
            remove_profile_photo: true,
        }));
    }

    const submit = (e) => {
        e.preventDefault();
        post(route('profile.update'), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setPhotoPreview(null);
                setData((prev) => ({
                    ...prev,
                    profile_photo: null,
                    remove_profile_photo: false,
                }));
            },
        });
    };

    return (
        <section className={className}>
            <header className="mb-4 pb-3 border-b border-gray-100">
                <h2 className="text-base font-bold text-gray-900">Informasi Pribadi &amp; Foto Profil</h2>
                <p className="text-xs text-gray-600 mt-0.5">Perbarui foto profil, data diri, nomor kontak, dan wilayah domisili Anda.</p>
            </header>

            <form onSubmit={submit} className="space-y-4">
                {/* Foto Profil */}
                <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 flex flex-col sm:flex-row sm:items-center gap-4">
                    <UserAvatar
                        src={displayedPhoto}
                        name={data.name || user.name}
                        sizeClass="w-16 h-16"
                        textClass="text-xl"
                        className="border-2 border-white shadow-xs"
                    />
                    <div className="flex-1 min-w-0 space-y-2">
                        <div>
                            <p className="text-xs font-bold text-gray-900">Foto Profil</p>
                            <p className="text-[11px] text-gray-600">JPG, PNG, atau WEBP (maksimal 2MB).</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <label className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-gray-100 border border-gray-300 text-gray-800 text-xs font-bold rounded-xl cursor-pointer transition">
                                <Camera size={14} aria-hidden="true" />
                                <span>{displayedPhoto ? 'Ganti Foto' : 'Upload Foto'}</span>
                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={handlePhotoChange}
                                    className="hidden"
                                />
                            </label>
                            {displayedPhoto && (
                                <button
                                    type="button"
                                    onClick={handleRemovePhoto}
                                    className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 bg-red-50 hover:bg-red-100 border border-red-200 text-red-800 text-xs font-bold rounded-xl transition cursor-pointer"
                                >
                                    <Trash2 size={14} aria-hidden="true" />
                                    <span>Hapus Foto</span>
                                </button>
                            )}
                        </div>
                        {errors.profile_photo && <p className="text-red-700 text-xs font-medium">{errors.profile_photo}</p>}
                    </div>
                </div>

                <div>
                    <label htmlFor="profile-name" className="block text-xs font-semibold text-gray-700 mb-1">Nama lengkap *</label>
                    <input
                        id="profile-name"
                        type="text"
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                        className="w-full min-h-[42px] border border-gray-300 rounded-lg px-3.5 py-2 text-xs sm:text-sm focus:outline-none focus:border-emerald-700 focus:ring-0"
                    />
                    {errors.name && <p className="text-red-700 text-xs mt-1">{errors.name}</p>}
                </div>

                <div>
                    <label htmlFor="profile-email" className="block text-xs font-semibold text-gray-700 mb-1">Email *</label>
                    <input
                        id="profile-email"
                        type="email"
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        className="w-full min-h-[42px] border border-gray-300 rounded-lg px-3.5 py-2 text-xs sm:text-sm focus:outline-none focus:border-emerald-700 focus:ring-0"
                    />
                    {errors.email && <p className="text-red-700 text-xs mt-1">{errors.email}</p>}
                </div>

                <div>
                    <label htmlFor="profile-wa" className="block text-xs font-semibold text-gray-700 mb-1">Nomor WhatsApp</label>
                    <input
                        id="profile-wa"
                        type="text"
                        value={data.whatsapp_number}
                        onChange={(e) => setData('whatsapp_number', e.target.value)}
                        className="w-full min-h-[42px] border border-gray-300 rounded-lg px-3.5 py-2 text-xs sm:text-sm focus:outline-none focus:border-emerald-700 focus:ring-0"
                        placeholder="628123456789"
                    />
                    {errors.whatsapp_number && <p className="text-red-700 text-xs mt-1">{errors.whatsapp_number}</p>}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <label htmlFor="profile-kecamatan" className="block text-xs font-semibold text-gray-700 mb-1">Kecamatan</label>
                        <select
                            id="profile-kecamatan"
                            value={data.kecamatan}
                            onChange={(e) => setData((prev) => ({ ...prev, kecamatan: e.target.value, desa: '' }))}
                            className="w-full min-h-[44px] border border-gray-300 rounded-lg px-3.5 py-2 text-xs sm:text-sm focus:outline-none focus:border-emerald-700 focus:ring-0"
                        >
                            <option value="">Pilih kecamatan</option>
                            {Object.keys(banyuwangiRegions).map((kecamatan) => (
                                <option key={kecamatan} value={kecamatan}>{kecamatan}</option>
                            ))}
                        </select>
                        {errors.kecamatan && <p className="text-red-700 text-xs mt-1">{errors.kecamatan}</p>}
                    </div>
                    <div>
                        <label htmlFor="profile-desa" className="block text-xs font-semibold text-gray-700 mb-1">Desa / Kelurahan</label>
                        <select
                            id="profile-desa"
                            value={data.desa}
                            onChange={(e) => setData('desa', e.target.value)}
                            disabled={!data.kecamatan}
                            className="w-full min-h-[44px] border border-gray-300 rounded-lg px-3.5 py-2 text-xs sm:text-sm focus:outline-none focus:border-emerald-700 focus:ring-0"
                        >
                            <option value="">Pilih desa atau kelurahan</option>
                            {(banyuwangiRegions[data.kecamatan] || []).map((desa) => (
                                <option key={desa} value={desa}>{desa}</option>
                            ))}
                        </select>
                        {errors.desa && <p className="text-red-700 text-xs mt-1">{errors.desa}</p>}
                    </div>
                </div>

                <div>
                    <label htmlFor="profile-address" className="block text-xs font-semibold text-gray-700 mb-1">Alamat lengkap</label>
                    <textarea
                        id="profile-address"
                        value={data.address}
                        onChange={(e) => setData('address', e.target.value)}
                        className="w-full border border-gray-300 rounded-lg px-3.5 py-2 text-xs sm:text-sm focus:outline-none focus:border-emerald-700 focus:ring-0"
                        rows={2}
                        placeholder="Dusun Krajan RT 03/RW 01, rumah cat biru"
                    />
                    {errors.address && <p className="text-red-700 text-xs mt-1">{errors.address}</p>}
                </div>

                {mustVerifyEmail && user.email_verified_at === null && (
                    <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900">
                        Email Anda belum diverifikasi.
                        {status === 'verification-link-sent' && (
                            <span className="text-emerald-800 ml-1 font-semibold">Link verifikasi baru sudah dikirim.</span>
                        )}
                    </div>
                )}

                <div className="pt-2 flex justify-end">
                    <button
                        type="submit"
                        disabled={processing}
                        className="min-h-[44px] px-5 py-2.5 bg-emerald-700 text-white text-xs sm:text-sm font-semibold rounded-xl hover:bg-emerald-800 transition disabled:opacity-50 cursor-pointer"
                    >
                        {processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                    </button>
                </div>
            </form>
        </section>
    );
}
