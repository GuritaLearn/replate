import { Tag, AlertTriangle, Heart } from 'lucide-react';
import { getPriceRecommendation, evaluatePriceFairness } from '@/Utils/priceRecommendation';
import { getCategoryLabel } from '@/Utils/productMeta';

export default function PriceRecommendationBox({
    category,
    condition,
    quantity,
    unit,
    weightGrams,
    price,
    config,
    onApplyPrice,
    onSwitchToDonate,
}) {
    const rec = getPriceRecommendation({
        category,
        condition,
        quantity,
        unit,
        weightGrams,
        config,
    });

    const fairnessWarning = evaluatePriceFairness({
        price,
        category,
        condition,
        quantity,
        unit,
        weightGrams,
        config,
    });

    const unitLabel = unit || 'satuan';
    const categoryLabel = getCategoryLabel(category);

    return (
        <div className="space-y-2.5">
            {/* Kotak Saran Harga */}
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold text-emerald-900 flex items-center gap-1.5">
                        <Tag size={14} className="text-emerald-700 shrink-0" aria-hidden="true" />
                        <span>Rekomendasi harga ({categoryLabel})</span>
                    </p>
                    <span className="text-[11px] font-medium text-emerald-800 bg-white px-2 py-0.5 rounded-md border border-emerald-200">
                        ~{rec.unitWeightGrams.toLocaleString('id-ID')}g / {unitLabel}
                    </span>
                </div>

                {rec.isNonFood ? (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-emerald-800 leading-relaxed">
                            Untuk pakan atau kompos, <strong>donasi gratis</strong> biasanya paling mudah tersalurkan.
                            Jika dijual, batasi maksimal <strong>Rp {rec.maxUnitPrice.toLocaleString('id-ID')} / {unitLabel}</strong>.
                        </p>
                        <div className="flex items-center gap-2">
                            {onSwitchToDonate && (
                                <button
                                    type="button"
                                    onClick={onSwitchToDonate}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-lg text-[11px] transition cursor-pointer"
                                >
                                    <Heart size={12} aria-hidden="true" />
                                    Ubah ke Donasi
                                </button>
                            )}
                            <button
                                type="button"
                                onClick={() => onApplyPrice(String(rec.maxUnitPrice))}
                                className="px-2.5 py-1.5 bg-white hover:bg-emerald-100 text-emerald-900 font-semibold rounded-lg text-[11px] border border-emerald-300 transition cursor-pointer"
                            >
                                Pakai Rp {rec.maxUnitPrice.toLocaleString('id-ID')}
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-emerald-900 leading-relaxed">
                            Rentang saran:{' '}
                            <strong>
                                Rp {rec.minUnitPrice.toLocaleString('id-ID')} - Rp {rec.maxUnitPrice.toLocaleString('id-ID')}
                            </strong>{' '}
                            per {unitLabel}
                        </p>
                        <button
                            type="button"
                            onClick={() => onApplyPrice(String(rec.suggestedUnitPrice))}
                            className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-lg text-[11px] transition cursor-pointer"
                        >
                            Pakai Rp {rec.suggestedUnitPrice.toLocaleString('id-ID')}
                        </button>
                    </div>
                )}
            </div>

            {/* Peringatan Kewajaran Harga (Halus / Non-Blokir) */}
            {fairnessWarning && (
                <div
                    role="status"
                    className="p-3 bg-amber-50 border border-amber-300 rounded-xl text-xs text-amber-950 flex items-start gap-2"
                >
                    <AlertTriangle size={15} className="text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="space-y-1">
                        <p className="font-semibold text-amber-950">Catatan kewajaran harga (opsional)</p>
                        <p className="text-amber-900 leading-relaxed">{fairnessWarning.message}</p>
                    </div>
                </div>
            )}
        </div>
    );
}
