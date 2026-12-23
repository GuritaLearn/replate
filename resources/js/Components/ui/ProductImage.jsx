
import { useState } from 'react';

const DEFAULT_IMAGE = '/image/image default.jpg';

export function ProductImage({
    src,
    alt = 'Foto Produk',
    className = 'w-full h-full object-cover',
    containerClassName = 'w-full h-full relative overflow-hidden bg-gray-100',
    aspect = 'aspect-square',
}) {
    const [failedSrc, setFailedSrc] = useState(null);

    const normalizedSrc = typeof src === 'string' ? src.trim() : '';

    // Validasi apakah src adalah dummy / placeholder / kosong
    const isInvalid =
        !normalizedSrc ||
        normalizedSrc.includes('placeholder') ||
        normalizedSrc.includes('dummy') ||
        normalizedSrc === 'null';

    const hasError = failedSrc !== null && failedSrc === normalizedSrc;

    const imageSrc = (!isInvalid && !hasError)
        ? (normalizedSrc.startsWith('http') || normalizedSrc.startsWith('/') ? normalizedSrc : `/storage/${normalizedSrc}`)
        : DEFAULT_IMAGE;

    return (
        <div className={`${containerClassName} ${aspect}`}>
            <img
                src={imageSrc}
                alt={alt}
                onError={() => {
                    if (imageSrc !== DEFAULT_IMAGE) {
                        setFailedSrc(normalizedSrc);
                    }
                }}
                className={`${className}`}
                loading="lazy"
            />
        </div>
    );
}

export default ProductImage;
