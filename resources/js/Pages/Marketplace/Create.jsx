import AppLayout from '@/Layouts/AppLayout';
import { Head, useForm, Link, usePage } from '@inertiajs/react';
import { useState, useMemo } from 'react';
import PriceRecommendationBox from '@/Components/Marketplace/PriceRecommendationBox';
import ProductTimeoutAndExpirySection from '@/Components/Marketplace/ProductTimeoutAndExpirySection';
import PartnerTransferPreferenceSection from '@/Components/Marketplace/PartnerTransferPreferenceSection';
import {
    CATEGORY_OPTIONS,
    CONDITION_OPTIONS,
    UNIT_OPTIONS,
    detectTagCompatibilityWarning,
    getCategoryMeta,
} from '@/Utils/productMeta';
import {
    ArrowLeft,
    ArrowRight,
    Upload,
    Image,
    Tag,
    Scale,
    ShoppingBasket,
    ArrowLeftRight,
    Heart,
    AlertTriangle,
    X,
    MapPin,
    Info,
    AlertCircle,
} from 'lucide-react';

const modeOptions = [
    { value: 'sell',          label: 'Jual',         icon: ShoppingBasket,  desc: 'Jual dengan harga yang ditentukan',          color: 'border-green-400  bg-green-50  text-green-700'  },
    { value: 'barter',        label: 'Barter',       icon: ArrowLeftRight,  desc: 'Tukar dengan barang lain',                   color: 'border-violet-400 bg-violet-50 text-violet-700' },
    { value: 'sell_and_barter', label: 'Jual & Barter', icon: Tag,          desc: 'Bisa dijual atau dibarter',                  color: 'border-amber-400  bg-amber-50  text-amber-700'  },
    { value: 'donate',        label: 'Donasi',       icon: Heart,           desc: 'Berikan gratis untuk yang membutuhkan',       color: 'border-sky-400    bg-sky-50    text-sky-700'    },
];

export default function Create({
    categoryOptions: serverCategoryOptions = null,
    conditionOptions: serverConditionOptions = null,
    priceRecommendationConfig = null,
    timeoutMinutesMap = null,
}) {
    const { auth } = usePage().props;
    const categoryList = serverCategoryOptions?.length ? serverCategoryOptions : CATEGORY_OPTIONS;
    const conditionList = serverConditionOptions?.length ? serverConditionOptions : CONDITION_OPTIONS;

    const { data, setData, post, processing, errors } = useForm({
        title: '',
        description: '',
        photos: [],
        category: 'sayur',
        condition: 'layak_konsumsi',
        weight_grams: '',
        quantity: 1,
        unit: 'porsi',
        transaction_mode: 'sell',
        price: '',
        expired_at: '',
        barter_description: '',
        pickup_type: 'rumah',
        pickup_address: '',
        pickup_notes: '',
        allow_partner_transfer: true,
    });

    const [previews, setPreviews] = useState([]);
    const [photoLimitError, setPhotoLimitError] = useState('');
    const selectedCategoryMeta = getCategoryMeta(data.category, categoryList);
    const minimumSellingWeight = (selectedCategoryMeta?.min_selling_weight_grams ?? 500).toLocaleString('id-ID');
    const sellsProduct = ['sell', 'sell_and_barter'].includes(data.transaction_mode);
    const forcesPakanKompos = Boolean(selectedCategoryMeta?.forces_pakan_kompos);

    const tagCompatibilityWarning = useMemo(
        () => detectTagCompatibilityWarning({
            title: data.title,
            description: data.description,
            category: data.category,
            condition: data.condition,
        }),
        [data.title, data.description, data.category, data.condition]
    );

    function handleCategoryChange(nextCategory) {
        const meta = getCategoryMeta(nextCategory, categoryList);
        if (meta?.forces_pakan_kompos) {
            setData((prev) => ({
                ...prev,
                category: nextCategory,
                condition: 'layak_pakan_kompos',
            }));
            return;
        }
        setData('category', nextCategory);
    }

    function handlePhotos(e) {
        const picked = Array.from(e.target.files || []);
        e.target.value = '';
        if (picked.length === 0) return;

        const remainingSlots = 5 - data.photos.length;
        if (remainingSlots <= 0) {
            setPhotoLimitError('Maksimal 5 foto produk sudah tercapai.');
            return;
        }

        const accepted = picked.slice(0, remainingSlots);
        if (picked.length > remainingSlots) {
            setPhotoLimitError(`Hanya ${remainingSlots} foto tambahan yang dapat dimasukkan (maksimal 5 foto).`);
        } else {
            setPhotoLimitError('');
        }

        const nextFiles = [...data.photos, ...accepted];
        const nextPreviews = [...previews, ...accepted.map((file) => URL.createObjectURL(file))];
        setData('photos', nextFiles);
        setPreviews(nextPreviews);
    }

    function removePhotoAt(index) {
        setPhotoLimitError('');
        const nextFiles = data.photos.filter((_, i) => i !== index);
        const nextPreviews = previews.filter((_, i) => i !== index);
        setData('photos', nextFiles);
        setPreviews(nextPreviews);
    }

    function setMainPhotoAt(index) {
        if (index === 0) return;
        const nextFiles = [data.photos[index], ...data.photos.filter((_, i) => i !== index)];
        const nextPreviews = [previews[index], ...previews.filter((_, i) => i !== index)];
        setData('photos', nextFiles);
        setPreviews(nextPreviews);
    }

    function handleUseProfileAddress() {
        if (!auth?.user) return;
        const parts = [
            auth.user.address,
            auth.user.desa ? `Desa ${auth.user.desa}` : '',
            auth.user.kecamatan ? `Kec. ${auth.user.kecamatan}` : '',
        ].filter(Boolean);
        const fullAddress = parts.join(', ');
        if (fullAddress) {
            setData('pickup_address', fullAddress);
        } else if (auth.user.desa || auth.user.kecamatan) {
            setData('pickup_address', `${auth.user.desa ? 'Desa ' + auth.user.desa : ''}, ${auth.user.kecamatan ? 'Kec. ' + auth.user.kecamatan : ''}`);
        }
    }

    function handleSubmit(e) {
        e.preventDefault();
        post('/products', { forceFormData: true });
    }

    return (
        <AppLayout>
            <Head title="Upload Produk" />

            <div className="w-full max-w-3xl mx-auto">
                <Link href="/marketplace" className="inline-flex items-center gap-1.5 min-h-8 text-sm text-gray-500 hover:text-gray-700 mb-3">
                    <ArrowLeft size={16} />
                    Kembali ke marketplace
                </Link>

                <div className="mb-5">
                    <h1 className="text-2xl font-bold text-gray-900">Upload produk</h1>
                    <p className="text-sm text-gray-500 mt-0.5">Bagikan food waste agar tidak terbuang sia-sia</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Multi Foto Produk (1 - 5 Foto) */}
                    <div className="bg-white rounded-2xl border border-gray-200 p-5 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                            <label className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                                <Image size={16} className="text-emerald-700" aria-hidden="true" />
                                Foto produk *
                            </label>
                            <span className="text-xs font-semibold text-gray-600">
                                {previews.length} / 5 foto (JPG, PNG, WEBP maks. 2MB)
                            </span>
                        </div>

                        {previews.length > 0 ? (
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                {previews.map((src, idx) => (
                                    <div key={src} className="relative aspect-square rounded-xl overflow-hidden border border-gray-200 bg-gray-50 group">
                                        <img src={src} alt={`Foto produk ${idx + 1}`} className="w-full h-full object-cover" />
                                        {idx === 0 ? (
                                            <span className="absolute top-2 left-2 px-2 py-0.5 bg-emerald-700 text-white text-[10px] font-bold rounded-md">
                                                Foto Utama
                                            </span>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={() => setMainPhotoAt(idx)}
                                                className="absolute bottom-2 left-2 px-2 py-1 bg-black/75 hover:bg-black text-white text-[10px] font-bold rounded-md cursor-pointer"
                                            >
                                                Jadikan Utama
                                            </button>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => removePhotoAt(idx)}
                                            aria-label={`Hapus foto ${idx + 1}`}
                                            className="absolute top-2 right-2 w-8 h-8 bg-black/70 text-white rounded-full flex items-center justify-center hover:bg-red-700 transition cursor-pointer"
                                        >
                                            <X size={15} aria-hidden="true" />
                                        </button>
                                    </div>
                                ))}

                                {previews.length < 5 && (
                                    <label className="aspect-square flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-emerald-700 hover:bg-emerald-50/40 transition p-3 text-center">
                                        <Upload size={22} className="text-gray-500 mb-1.5" aria-hidden="true" />
                                        <span className="text-xs font-bold text-gray-700">Tambah Foto</span>
                                        <span className="text-[11px] text-gray-600 mt-0.5">Sisa {5 - previews.length} slot</span>
                                        <input type="file" accept="image/*" multiple onChange={handlePhotos} className="hidden" />
                                    </label>
                                )}
                            </div>
                        ) : (
                            <label className="flex flex-col items-center justify-center h-48 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-emerald-700 hover:bg-emerald-50/40 transition">
                                <Upload size={28} className="text-gray-500 mb-2" aria-hidden="true" />
                                <p className="text-sm font-semibold text-gray-700">Klik untuk pilih 1 hingga 5 foto produk</p>
                                <p className="text-xs text-gray-600 mt-0.5">JPG, PNG, WEBP (maks. 2MB per foto)</p>
                                <input type="file" accept="image/*" multiple onChange={handlePhotos} className="hidden" />
                            </label>
                        )}

                        {photoLimitError && <p className="text-amber-800 text-xs font-semibold">{photoLimitError}</p>}
                        {(errors.photo || errors.photos || errors['photos.0']) && (
                            <p className="text-red-700 text-xs font-medium">{errors.photo || errors.photos || errors['photos.0']}</p>
                        )}
                    </div>

                    {/* Info Produk */}
                    <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-4">
                        <p className="text-sm font-semibold text-gray-900">Informasi produk</p>

                        <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1.5">Judul produk *</label>
                            <input
                                type="text"
                                value={data.title}
                                onChange={e => setData('title', e.target.value)}
                                className="input-field"
                                placeholder="Contoh: Nasi Kotak Sisa Katering"
                            />
                            {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1.5">Deskripsi *</label>
                            <textarea
                                value={data.description}
                                onChange={e => setData('description', e.target.value)}
                                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-green-400 focus:ring-1 focus:ring-green-400"
                                rows={3}
                                placeholder="Jelaskan kondisi, asal, dan kelayakan produk..."
                            />
                            {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
                        </div>

                        <div>
                            <label htmlFor="create-category" className="block text-xs font-medium text-gray-600 mb-1.5">Kategori food waste *</label>
                            <select
                                id="create-category"
                                value={data.category}
                                onChange={e => handleCategoryChange(e.target.value)}
                                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-green-400 focus:ring-1 focus:ring-green-400 cursor-pointer"
                            >
                                {categoryList.map((cat) => (
                                    <option key={cat.value} value={cat.value}>
                                        {cat.label}
                                    </option>
                                ))}
                            </select>
                            {selectedCategoryMeta?.description && (
                                <p className="text-xs text-gray-500 mt-1.5">{selectedCategoryMeta.description}</p>
                            )}
                            {errors.category && <p className="text-red-500 text-xs mt-1">{errors.category}</p>}

                            {selectedCategoryMeta?.requires_verification && auth?.user?.role !== 'verified_seller' && auth?.user?.role !== 'admin' && (
                                <div className="mt-2.5 p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900 space-y-1.5">
                                    <p className="font-semibold flex items-center gap-1.5">
                                        <AlertTriangle size={14} className="text-amber-600 flex-shrink-0" aria-hidden="true" />
                                        Perhatian: Penjualan Produk Olahan UMKM Perlu Verifikasi
                                    </p>
                                    <p className="text-amber-800">
                                        Untuk menjaga standar higienitas pangan desa, produk olahan awetan UMKM hanya dapat diunggah oleh <strong>Penjual Terverifikasi</strong> (memiliki izin PIRT atau rekomendasi BUMDes/Desa).
                                    </p>
                                    <Link
                                        href="/seller/apply"
                                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-lg text-xs transition"
                                    >
                                        Ajukan Verifikasi Penjual Olahan <ArrowRight size={12} aria-hidden="true" />
                                    </Link>
                                </div>
                            )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div>
                                <label htmlFor="create-quantity" className="block text-xs font-medium text-gray-600 mb-1.5">Jumlah Stok *</label>
                                <input
                                    id="create-quantity"
                                    type="number"
                                    value={data.quantity}
                                    onChange={e => setData('quantity', e.target.value)}
                                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-green-400 focus:ring-1 focus:ring-green-400"
                                    min="1"
                                    placeholder="1"
                                />
                                {errors.quantity && <p className="text-red-500 text-xs mt-1">{errors.quantity}</p>}
                            </div>
                            <div>
                                <label htmlFor="create-unit" className="block text-xs font-medium text-gray-600 mb-1.5">Satuan Produk *</label>
                                <select
                                    id="create-unit"
                                    value={data.unit}
                                    onChange={e => setData('unit', e.target.value)}
                                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-green-400 focus:ring-1 focus:ring-green-400 cursor-pointer"
                                >
                                    {UNIT_OPTIONS.map((opt) => (
                                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label htmlFor="create-weight" className="flex items-center gap-1 text-xs font-medium text-gray-600 mb-1.5">
                                    <Scale size={12} aria-hidden="true" /> Estimasi Berat (gram)
                                </label>
                                <input
                                    id="create-weight"
                                    type="number"
                                    value={data.weight_grams}
                                    onChange={e => setData('weight_grams', e.target.value)}
                                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-green-400 focus:ring-1 focus:ring-green-400"
                                    min="0"
                                    placeholder={data.unit === 'kg' && data.quantity ? `${(parseInt(data.quantity) || 1) * 1000}` : 'Otomatis dihitung'}
                                />
                                {errors.weight_grams ? (
                                    <p className="text-red-500 text-xs mt-1">{errors.weight_grams}</p>
                                ) : (
                                    <p className="text-[11px] text-gray-500 mt-1">
                                        {data.unit === 'kg'
                                            ? `Otomatis: ${data.quantity || 1} kg (${((parseInt(data.quantity) || 1) * 1000).toLocaleString('id-ID')}g)`
                                            : 'Boleh dikosongkan (otomatis diestimasi)'}
                                        {sellsProduct && ` Berat total minimal ${minimumSellingWeight} gram.`}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Kondisi */}
                    <fieldset className="bg-white rounded-2xl border border-gray-100 p-5">
                        <p className="text-sm font-semibold text-gray-900 mb-3">Kondisi kelayakan produk *</p>
                        {forcesPakanKompos && (
                            <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mb-3">
                                Sisa organik otomatis menggunakan kondisi Pakan Hewan atau Kompos.
                            </p>
                        )}
                        <div className="space-y-2">
                            {conditionList.map((opt) => {
                                const isDisabled = forcesPakanKompos && opt.value !== 'layak_pakan_kompos';
                                const colorClass = CONDITION_OPTIONS.find((item) => item.value === opt.value)?.color ?? 'border-green-400 bg-green-50';
                                const radioStyle = {
                                    layak_konsumsi: {
                                        border: 'border-green-500',
                                        fill: 'bg-green-500',
                                        focus: 'focus-within:ring-green-500',
                                    },
                                    layak_olah: {
                                        border: 'border-amber-500',
                                        fill: 'bg-amber-500',
                                        focus: 'focus-within:ring-amber-500',
                                    },
                                    layak_pakan_kompos: {
                                        border: 'border-red-500',
                                        fill: 'bg-red-500',
                                        focus: 'focus-within:ring-red-500',
                                    },
                                }[opt.value] ?? {
                                    border: 'border-green-500',
                                    fill: 'bg-green-500',
                                    focus: 'focus-within:ring-green-500',
                                };
                                const descText = opt.description ?? opt.desc;
                                return (
                                    <label
                                        key={opt.value}
                                        className={`flex items-center gap-3 p-3 rounded-xl border-2 transition focus-within:ring-2 ${radioStyle.focus} focus-within:ring-offset-2
                                            ${isDisabled ? 'opacity-50 cursor-not-allowed border-gray-100 bg-gray-50' : 'cursor-pointer'}
                                            ${!isDisabled && data.condition === opt.value ? colorClass + ' border-opacity-100' : !isDisabled ? 'border-gray-100 hover:border-gray-200' : ''}`}
                                    >
                                        <input
                                            type="radio"
                                            name="condition"
                                            value={opt.value}
                                            checked={data.condition === opt.value}
                                            disabled={isDisabled}
                                            onChange={e => setData('condition', e.target.value)}
                                            className="sr-only"
                                        />
                                        <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0
                                            ${data.condition === opt.value ? radioStyle.border : 'border-gray-300'}`}>
                                            {data.condition === opt.value && <div className={`w-2 h-2 rounded-full ${radioStyle.fill}`} />}
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-gray-900">{opt.label}</p>
                                            <p className="text-xs text-gray-600">{descText}</p>
                                        </div>
                                    </label>
                                );
                            })}
                        </div>

                        {/* Peringatan Realtime Larangan Kata Tag */}
                        {tagCompatibilityWarning && (
                            <div className="mt-3.5 p-3.5 bg-red-50 border border-red-200 rounded-xl text-xs text-red-900 flex items-start gap-2.5 animate-fadeIn">
                                <AlertCircle size={18} className="text-red-600 mt-0.5 shrink-0" aria-hidden="true" />
                                <div className="space-y-1.5 flex-1">
                                    <p className="font-bold text-red-900">Peringatan Keselamatan Tag Produk:</p>
                                    <p className="text-red-800 leading-relaxed">{tagCompatibilityWarning.message}</p>
                                    <button
                                        type="button"
                                        onClick={() => setData('condition', tagCompatibilityWarning.targetCondition)}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-bold text-xs transition cursor-pointer shadow-2xs"
                                    >
                                        Ubah Tag ke "Pakan Hewan atau Kompos"
                                    </button>
                                </div>
                            </div>
                        )}

                        {errors.condition && (
                            <p className="text-red-600 text-xs font-semibold mt-2.5">{errors.condition}</p>
                        )}

                        <ProductTimeoutAndExpirySection
                            idPrefix="create"
                            category={data.category}
                            condition={data.condition}
                            expiredAt={data.expired_at}
                            onChangeExpiredAt={(val) => setData('expired_at', val)}
                            error={errors.expired_at}
                            timeoutMinutesMap={timeoutMinutesMap}
                        />
                    </fieldset>

                    {/* Mode Transaksi */}
                    <div className="bg-white rounded-2xl border border-gray-100 p-5">
                        <p className="text-sm font-semibold text-gray-900 mb-3">Mode transaksi *</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {modeOptions.map((opt) => {
                                const Icon = opt.icon;
                                const isSelected = data.transaction_mode === opt.value;
                                return (
                                    <label
                                        key={opt.value}
                                        className={`flex flex-col items-center gap-1.5 p-4 rounded-xl border-2 cursor-pointer transition text-center focus-within:ring-2 focus-within:ring-green-500 focus-within:ring-offset-2
                                            ${isSelected ? opt.color + ' border-opacity-100' : 'border-gray-100 hover:border-gray-200'}`}
                                    >
                                        <input
                                            type="radio"
                                            name="transaction_mode"
                                            value={opt.value}
                                            checked={isSelected}
                                            onChange={e => setData('transaction_mode', e.target.value)}
                                            className="hidden"
                                        />
                                        <Icon size={22} className={isSelected ? '' : 'text-gray-400'} />
                                        <p className="text-sm font-medium">{opt.label}</p>
                                        <p className="text-[10px] text-gray-500 leading-tight">{opt.desc}</p>
                                    </label>
                                );
                            })}
                        </div>
                    </div>

                    {/* Harga */}
                    {(data.transaction_mode === 'sell' || data.transaction_mode === 'sell_and_barter') && (
                        <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-3">
                            <div>
                                <label htmlFor="create-price" className="block text-sm font-medium text-gray-900 mb-1">
                                    Harga per satuan * <span className="text-xs text-gray-500 font-normal">(Rp / {data.unit || 'satuan'})</span>
                                </label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-gray-500">Rp</span>
                                    <input
                                        id="create-price"
                                        type="number"
                                        value={data.price}
                                        onChange={e => setData('price', e.target.value)}
                                        className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-green-400 focus:ring-1 focus:ring-green-400"
                                        min="0"
                                        placeholder="Contoh: 15000"
                                    />
                                </div>
                                {errors.price && <p className="text-red-500 text-xs mt-1.5">{errors.price}</p>}
                            </div>

                            <PriceRecommendationBox
                                category={data.category}
                                condition={data.condition}
                                quantity={data.quantity}
                                unit={data.unit}
                                weightGrams={data.weight_grams}
                                price={data.price}
                                config={priceRecommendationConfig}
                                onApplyPrice={(suggested) => setData('price', suggested)}
                                onSwitchToDonate={() => setData('transaction_mode', 'donate')}
                            />

                            <div className="p-3 bg-gray-50 border border-gray-200 rounded-xl text-xs space-y-1.5">
                                <p className="font-semibold text-gray-800 flex items-center gap-1.5">
                                    <Info size={14} className="text-gray-600 shrink-0" aria-hidden="true" />
                                    <span>Ini adalah harga untuk 1 {data.unit || 'satuan'}, bukan total keseluruhan.</span>
                                </p>
                                <p className="text-gray-600 leading-relaxed">
                                    Pembeli dapat menentukan jumlah yang ingin mereka beli (misal: 1 {data.unit || 'satuan'} atau seluruhnya).
                                </p>
                                {parseInt(data.price || 0) > 0 && (
                                    <div className="pt-2 mt-1.5 border-t border-gray-200 flex items-center justify-between font-medium text-gray-900">
                                        <span>Estimasi total ({data.quantity || 1} {data.unit}):</span>
                                        <span className="font-bold text-green-700 text-sm">
                                            Rp {(parseInt(data.price || 0) * (parseInt(data.quantity) || 1)).toLocaleString('id-ID')}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Barter Description */}
                    {(data.transaction_mode === 'barter' || data.transaction_mode === 'sell_and_barter') && (
                        <div className="bg-white rounded-2xl border border-violet-100 p-5">
                            <label className="flex items-center gap-2 text-sm font-semibold text-violet-700 mb-3">
                                <ArrowLeftRight size={16} />
                                Menerima barter dalam bentuk *
                            </label>
                            <textarea
                                value={data.barter_description}
                                onChange={e => setData('barter_description', e.target.value)}
                                className="w-full border border-violet-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-400/20 bg-violet-50/30"
                                rows={2}
                                placeholder="Contoh: Mau ditukar dengan telur, beras, singkong, atau hasil kebun lainnya"
                            />
                            {errors.barter_description && <p className="text-red-500 text-xs mt-2">{errors.barter_description}</p>}
                        </div>
                    )}

                    {/* Lokasi Pengambilan */}
                    <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-4">
                        <p className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                            <MapPin size={16} className="text-gray-400" /> Lokasi pengambilan
                        </p>

                        <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1.5">Tipe pengambilan *</label>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                <label className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition focus-within:ring-2 focus-within:ring-green-500 focus-within:ring-offset-2 ${data.pickup_type === 'rumah' ? 'border-green-400 bg-green-50' : 'border-gray-100 hover:border-gray-200'}`}>
                                    <input
                                        type="radio"
                                        name="pickup_type"
                                        value="rumah"
                                        checked={data.pickup_type === 'rumah'}
                                        onChange={e => setData('pickup_type', e.target.value)}
                                        className="hidden"
                                    />
                                    <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${data.pickup_type === 'rumah' ? 'border-green-500' : 'border-gray-300'}`}>
                                        {data.pickup_type === 'rumah' && <div className="w-2 h-2 rounded-full bg-green-500" />}
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-900">Ambil di rumah</p>
                                        <p className="text-[10px] text-gray-500">Pembeli datang ke alamat Anda</p>
                                    </div>
                                </label>
                                <label className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition focus-within:ring-2 focus-within:ring-green-500 focus-within:ring-offset-2 ${data.pickup_type === 'drop_point' ? 'border-green-400 bg-green-50' : 'border-gray-100 hover:border-gray-200'}`}>
                                    <input
                                        type="radio"
                                        name="pickup_type"
                                        value="drop_point"
                                        checked={data.pickup_type === 'drop_point'}
                                        onChange={e => setData('pickup_type', e.target.value)}
                                        className="hidden"
                                    />
                                    <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${data.pickup_type === 'drop_point' ? 'border-green-500' : 'border-gray-300'}`}>
                                        {data.pickup_type === 'drop_point' && <div className="w-2 h-2 rounded-full bg-green-500" />}
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-900">Drop Point BUMDes</p>
                                        <p className="text-[10px] text-gray-500">Titipkan di pos desa</p>
                                    </div>
                                </label>
                            </div>
                            {errors.pickup_type && <p className="text-red-500 text-xs mt-1.5">{errors.pickup_type}</p>}
                        </div>

                        <div>
                            <div className="flex items-center justify-between mb-1.5">
                                <label className="block text-xs font-medium text-gray-500">Alamat lengkap *</label>
                                {auth?.user && (
                                    <button
                                        type="button"
                                        onClick={handleUseProfileAddress}
                                        className="text-xs font-semibold text-green-600 hover:text-green-700 hover:underline flex items-center gap-1 transition"
                                    >
                                        <MapPin size={12} />
                                        Gunakan Alamat Profil Saya
                                    </button>
                                )}
                            </div>
                            <textarea
                                value={data.pickup_address}
                                onChange={e => setData('pickup_address', e.target.value)}
                                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-green-400 focus:ring-1 focus:ring-green-400"
                                rows={2}
                                placeholder="Contoh: Jl. Raya Desa No. 5, RT 03/RW 01, depan balai desa"
                            />
                            {errors.pickup_address && <p className="text-red-500 text-xs mt-1">{errors.pickup_address}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1.5">Catatan pengambilan</label>
                            <input
                                type="text"
                                value={data.pickup_notes}
                                onChange={e => setData('pickup_notes', e.target.value)}
                                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-green-400 focus:ring-1 focus:ring-green-400"
                                placeholder="Contoh: Ambil sebelum jam 5 sore, hubungi WA dulu"
                            />
                            {errors.pickup_notes && <p className="text-red-500 text-xs mt-1">{errors.pickup_notes}</p>}
                        </div>
                    </div>

                    <PartnerTransferPreferenceSection
                        value={data.allow_partner_transfer}
                        onChange={(val) => setData('allow_partner_transfer', val)}
                        error={errors.allow_partner_transfer}
                    />

                    {/* Disclaimer */}
                    <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl">
                        <AlertTriangle size={18} className="text-amber-500 flex-shrink-0 mt-0.5" />
                        <div>
                            <p className="text-sm text-amber-700 font-medium">Perhatian</p>
                            <p className="text-xs text-amber-600 mt-0.5">
                                Dengan mengunggah produk, Anda bertanggung jawab atas kondisi produk yang diunggah.
                                Produk yang berjamur, berlendir, atau tidak layak akan dihapus oleh admin.
                            </p>
                        </div>
                    </div>

                    {/* Submit */}
                    <button
                        type="submit"
                        disabled={processing || !!tagCompatibilityWarning}
                        className="w-full py-3.5 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700 transition disabled:opacity-50 flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:cursor-not-allowed"
                    >
                        {processing ? (
                            'Mengunggah...'
                        ) : tagCompatibilityWarning ? (
                            <>
                                <AlertCircle size={18} />
                                Perbaiki Tag Kondisi Sebelum Upload
                            </>
                        ) : (
                            <>
                                <Upload size={18} />
                                Upload produk
                            </>
                        )}
                    </button>
                </form>
            </div>
        </AppLayout>
    );
}