import { Link } from "react-router-dom";

interface BannerImage {
    src: string;
    width: number;
    height: number;
}

interface ResponsiveBannerProps {
    to: string;
    alt: string;
    mobile: BannerImage;
    desktop: BannerImage;
    /* true solo para el banner principal (visible al cargar) */
    priority?: boolean;
    className?: string;
}

/**
 * Banner con <picture>: el navegador descarga SOLO la imagen de su tamaño
 * (antes se descargaban las dos y se ocultaba una con CSS).
 * width/height reservan el espacio exacto y evitan saltos al cargar.
 */
export default function ResponsiveBanner({ to, alt, mobile, desktop, priority = false, className = "" }: ResponsiveBannerProps) {
    return (
        <Link to={to} className={`block overflow-hidden rounded-2xl bg-gray-100 md:rounded-3xl ${className}`}>
            <picture>
                <source media="(min-width: 768px)" srcSet={desktop.src} width={desktop.width} height={desktop.height} />
                <img
                    src={mobile.src}
                    width={mobile.width}
                    height={mobile.height}
                    alt={alt}
                    loading={priority ? "eager" : "lazy"}
                    fetchPriority={priority ? "high" : "auto"}
                    decoding={priority ? "sync" : "async"}
                    className="h-auto w-full"
                />
            </picture>
        </Link>
    );
}
