import { Calendar, Clock } from 'lucide-react';

const EXPIRABLE_CATEGORIES = ['roti_kue', 'makanan_kemasan', 'olahan_umkm', 'roti_kemasan'];

const FALLBACK_MINUTES = {
    siap_santap: { layak_konsumsi: 240, layak_olah: 360, layak_pakan_kompos: 1440 },
    roti_kue: { layak_konsumsi: 1440, layak_olah: 1440, layak_pakan_kompos: 10080 },
    roti_kemasan: { layak_konsumsi: 1440, layak_olah: 1440, layak_pakan_kompos: 10080 },
    makanan_kemasan: { layak_konsumsi: 4320, layak_olah: 4320, layak_pakan_kompos: 10080 },
    sayur: { layak_konsumsi: 1440, layak_olah: 4320, layak_pakan_kompos: 10080 },
    buah: { layak_konsumsi: 1440, layak_olah: 4320, layak_pakan_kompos: 10080 },
    sayur_buah: { layak_konsumsi: 1440, layak_olah: 4320, layak_pakan_kompos: 10080 },
    daging_ikan_telur: { layak_konsumsi: 720, layak_olah: 1440, layak_pakan_kompos: 10080 },
    bahan_pokok: { layak_konsumsi: 2880, layak_olah: 7200, layak_pakan_kompos: 10080 },
    olahan_umkm: { layak_konsumsi: 20160, layak_olah: 20160, layak_pakan_kompos: 10080 },
    sisa_organik: { layak_konsumsi: 10080, layak_olah: 10080, layak_pakan_kompos: 10080 },
};

function formatDurationMinutes(minutes) {
    if (!minutes || minutes <= 0) return '4 jam';
    if (minutes % 1440 === 0) {
        return `${minutes / 1440} hari`;
    }
    if (minutes >= 60) {
        const hours = Math.round(minutes / 60);
        return `${hours} jam`;
    }
    return `${minutes} menit`;
}

function getMinLocalDateTime() {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

export default function ProductTimeoutAndExpirySection({
    idPrefix = 'product',
    category,
    condition,
    expiredAt,
    onChangeExpiredAt,
    error,
    timeoutMinutesMap = null,
}) {
    const minutes =
        timeoutMinutesMap?.[category]?.[condition] ??
        FALLBACK_MINUTES[category]?.[condition] ??
        2880;
    const durationLabel = formatDurationMinutes(minutes);
    const stage1Label = formatDurationMinutes(Math.round(minutes * 0.75));
    const showExpiryField = EXPIRABLE_CATEGORIES.includes(category) || Boolean(expiredAt);

    return (
        <div className="space-y-3 mt-3">
            <div className="p-3 bg-sky-50 border border-sky-200 rounded-xl text-xs text-sky-950 flex items-start gap-2">
                <Clock size={15} className="text-sky-700 shrink-0 mt-0.5" aria-hidden="true" />
                <p className="leading-relaxed">
                    Batas tayang aman otomatis: <strong>{durationLabel}</strong> (turun harga 25% setelah{' '}
                    <strong>{stage1Label}</strong>, lalu masuk jalur donasi saat waktu habis).
                </p>
            </div>

            {showExpiryField && (
                <div className="p-3.5 bg-gray-50 border border-gray-200 rounded-xl space-y-1.5">
                    <label
                        htmlFor={`${idPrefix}-expired-at`}
                        className="flex items-center gap-1.5 text-xs font-semibold text-gray-800"
                    >
                        <Calendar size={14} className="text-gray-600" aria-hidden="true" />
                        <span>Tanggal &amp; Jam Kedaluwarsa (Opsional)</span>
                    </label>
                    <input
                        id={`${idPrefix}-expired-at`}
                        type="datetime-local"
                        value={expiredAt || ''}
                        min={getMinLocalDateTime()}
                        onChange={(e) => onChangeExpiredAt(e.target.value)}
                        className="w-full border border-gray-200 bg-white rounded-xl px-3.5 py-2 text-sm text-gray-900 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500"
                    />
                    <p className="text-[11px] text-gray-600 leading-relaxed">
                        Jika diisi dan waktunya lebih cepat dari {durationLabel}, batas tayang otomatis mengikuti waktu kedaluwarsa ini agar produk tidak melewati batas aman.
                    </p>
                    {error && <p className="text-red-600 text-xs font-medium">{error}</p>}
                </div>
            )}
        </div>
    );
}
