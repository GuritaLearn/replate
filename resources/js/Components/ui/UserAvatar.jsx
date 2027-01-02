import { useState, useEffect } from 'react';

export function resolveAvatarSrc(src) {
    if (!src) return null;
    if (src.startsWith('blob:') || src.startsWith('data:') || src.startsWith('http://') || src.startsWith('https://')) {
        return src;
    }
    return `/storage/${src.replace(/^\/+/, '')}`;
}

export default function UserAvatar({
    src,
    name = 'U',
    sizeClass = 'w-10 h-10',
    textClass = 'text-sm',
    roundedClass = 'rounded-full',
    className = '',
}) {
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        setFailed(false);
    }, [src]);

    const resolvedSrc = !failed ? resolveAvatarSrc(src) : null;
    const initial = (name || 'U').trim().charAt(0).toUpperCase() || 'U';

    if (resolvedSrc) {
        return (
            <img
                src={resolvedSrc}
                alt={name}
                onError={() => setFailed(true)}
                className={`${sizeClass} ${roundedClass} object-cover flex-shrink-0 bg-white ${className}`}
            />
        );
    }

    return (
        <div
            aria-hidden="true"
            className={`${sizeClass} ${roundedClass} bg-emerald-100 text-emerald-900 flex items-center justify-center font-bold flex-shrink-0 ${textClass} ${className}`}
        >
            {initial}
        </div>
    );
}
