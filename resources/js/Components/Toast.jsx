import { useState, useEffect, useRef } from 'react';
import { usePage } from '@inertiajs/react';
import { CheckCircle2, X, AlertTriangle, Info } from 'lucide-react';

const VARIANT_STYLES = {
    success: {
        title: 'Berhasil',
        icon: CheckCircle2,
        border: 'border-l-emerald-700 border-gray-200',
        iconBg: 'bg-emerald-100 text-emerald-800',
        titleColor: 'text-emerald-900',
        role: 'status',
    },
    error: {
        title: 'Gagal',
        icon: AlertTriangle,
        border: 'border-l-red-700 border-gray-200',
        iconBg: 'bg-red-100 text-red-800',
        titleColor: 'text-red-900',
        role: 'alert',
    },
    warning: {
        title: 'Perhatian',
        icon: AlertTriangle,
        border: 'border-l-amber-700 border-gray-200',
        iconBg: 'bg-amber-100 text-amber-900',
        titleColor: 'text-amber-900',
        role: 'status',
    },
    info: {
        title: 'Informasi',
        icon: Info,
        border: 'border-l-blue-700 border-gray-200',
        iconBg: 'bg-blue-100 text-blue-800',
        titleColor: 'text-blue-900',
        role: 'status',
    },
};

export default function Toast() {
    const { flash, errors } = usePage().props;
    const [toast, setToast] = useState(null);
    const seqRef = useRef(0);

    useEffect(() => {
        let next = null;

        if (flash?.success) {
            next = { type: 'success', text: flash.success };
        } else if (flash?.error) {
            next = { type: 'error', text: flash.error };
        } else if (flash?.warning) {
            next = { type: 'warning', text: flash.warning };
        } else if (flash?.info) {
            next = { type: 'info', text: flash.info };
        } else if (flash?.status) {
            next = { type: 'info', text: flash.status };
        } else if (errors && Object.keys(errors).length > 0) {
            const firstError = Object.values(errors).flat()[0];
            if (firstError) {
                next = { type: 'error', text: String(firstError) };
            }
        }

        if (next) {
            seqRef.current += 1;
            setToast({ id: seqRef.current, ...next });
        }
    }, [flash?.success, flash?.error, flash?.warning, flash?.info, flash?.status, errors]);

    useEffect(() => {
        if (!toast) return undefined;
        const timer = setTimeout(() => setToast(null), 5000);
        return () => clearTimeout(timer);
    }, [toast]);

    if (!toast) return null;

    const cfg = VARIANT_STYLES[toast.type] || VARIANT_STYLES.info;
    const Icon = cfg.icon;

    return (
        <div
            role={cfg.role}
            aria-live="polite"
            className="fixed top-5 right-4 left-4 sm:left-auto z-[250] sm:w-full sm:max-w-sm print:hidden"
            style={{ animation: 'slide-in 0.25s ease-out' }}
        >
            <div className={`bg-white border border-l-4 rounded-2xl shadow-xl p-4 flex items-start gap-3 ${cfg.border}`}>
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${cfg.iconBg}`}>
                    <Icon size={18} aria-hidden="true" />
                </div>
                <div className="flex-1 min-w-0">
                    <p className={`text-xs font-extrabold uppercase tracking-wider ${cfg.titleColor}`}>
                        {cfg.title}
                    </p>
                    <p className="text-sm font-medium text-gray-800 mt-0.5 leading-snug break-words">
                        {toast.text}
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => setToast(null)}
                    aria-label="Tutup notifikasi"
                    className="min-w-[36px] min-h-[36px] -mr-1 -mt-1 flex items-center justify-center rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition flex-shrink-0 cursor-pointer"
                >
                    <X size={16} aria-hidden="true" />
                </button>
            </div>
        </div>
    );
}
