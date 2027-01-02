import { Recycle, Archive } from 'lucide-react';

export default function PartnerTransferPreferenceSection({ value = true, onChange, error }) {
    const isPartnerTransfer = Boolean(value);

    return (
        <fieldset className="bg-white rounded-2xl border border-gray-200 p-5 space-y-3">
            <div>
                <legend className="text-sm font-semibold text-gray-900">
                    Jika batas waktu tayang habis *
                </legend>
                <p className="text-xs text-gray-600 mt-1">
                    Pilih perlakuan otomatis apabila produk belum habis hingga batas waktu tayang berakhir.
                </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label
                    className={`flex items-start gap-3 p-3.5 min-h-[44px] rounded-xl border-2 cursor-pointer transition focus-within:ring-2 focus-within:ring-emerald-700 focus-within:ring-offset-2 ${
                        isPartnerTransfer
                            ? 'border-emerald-700 bg-emerald-50/70'
                            : 'border-gray-200 hover:border-gray-300 bg-white'
                    }`}
                >
                    <input
                        type="radio"
                        name="allow_partner_transfer"
                        value="1"
                        checked={isPartnerTransfer}
                        onChange={() => onChange(true)}
                        className="sr-only"
                    />
                    <div
                        className={`mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                            isPartnerTransfer ? 'border-emerald-700' : 'border-gray-400'
                        }`}
                    >
                        {isPartnerTransfer && <div className="w-2 h-2 rounded-full bg-emerald-700" />}
                    </div>
                    <div className="space-y-0.5">
                        <p className="text-sm font-semibold text-gray-900 flex items-center gap-1.5">
                            <Recycle size={15} className="text-emerald-700 shrink-0" aria-hidden="true" />
                            <span>Alihkan ke mitra pengolah</span>
                        </p>
                        <p className="text-xs text-gray-600 leading-relaxed">
                            Produk diteruskan ke peternak, kompos, atau maggot sesuai kuota agar tidak terbuang.
                        </p>
                    </div>
                </label>

                <label
                    className={`flex items-start gap-3 p-3.5 min-h-[44px] rounded-xl border-2 cursor-pointer transition focus-within:ring-2 focus-within:ring-stone-700 focus-within:ring-offset-2 ${
                        !isPartnerTransfer
                            ? 'border-stone-700 bg-stone-100/80'
                            : 'border-gray-200 hover:border-gray-300 bg-white'
                    }`}
                >
                    <input
                        type="radio"
                        name="allow_partner_transfer"
                        value="0"
                        checked={!isPartnerTransfer}
                        onChange={() => onChange(false)}
                        className="sr-only"
                    />
                    <div
                        className={`mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                            !isPartnerTransfer ? 'border-stone-700' : 'border-gray-400'
                        }`}
                    >
                        {!isPartnerTransfer && <div className="w-2 h-2 rounded-full bg-stone-700" />}
                    </div>
                    <div className="space-y-0.5">
                        <p className="text-sm font-semibold text-gray-900 flex items-center gap-1.5">
                            <Archive size={15} className="text-stone-700 shrink-0" aria-hidden="true" />
                            <span>Tutup listing otomatis</span>
                        </p>
                        <p className="text-xs text-gray-600 leading-relaxed">
                            Produk otomatis ditarik dari Marketplace saat waktu habis tanpa dialihkan ke mitra.
                        </p>
                    </div>
                </label>
            </div>

            {error && <p className="text-red-700 text-xs font-medium">{error}</p>}
        </fieldset>
    );
}
