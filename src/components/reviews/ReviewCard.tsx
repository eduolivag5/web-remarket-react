import { Link } from "react-router-dom";
import { BadgeCheck, ChevronRight, Star } from "lucide-react";
import { Review } from "../../types";
import { avatarTone, initials, reviewImage } from "./reviewUtils";
import ExpandableText from "../ui/ExpandableText";

export function Stars({ value, size = 14 }: { value: number; size?: number }) {
    return (
        <div className="flex items-center gap-0.5" role="img" aria-label={`${value.toFixed(1)} de 5 estrellas`}>
            {Array.from({ length: 5 }).map((_, i) => {
                const fill = Math.max(0, Math.min(1, value - i)); // admite medias estrellas
                return (
                    <span key={i} className="relative inline-flex" style={{ width: size, height: size }}>
                        <Star size={size} className="absolute fill-gray-200 text-gray-200" />
                        <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
                            <Star size={size} className="fill-amber-400 text-amber-400" />
                        </span>
                    </span>
                );
            })}
        </div>
    );
}

export function Author({ review, light = false }: { review: Review; light?: boolean }) {
    return (
        <div className="flex min-w-0 items-center gap-3">
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${avatarTone(review.userName)}`}>
                {initials(review.userName)}
            </span>
            <div className="min-w-0">
                <p className={`truncate text-sm font-semibold ${light ? "text-white" : "text-gray-900"}`}>{review.userName}</p>
                <p className={`flex items-center gap-1 text-xs ${light ? "text-white/70" : "text-gray-500"}`}>
                    <BadgeCheck size={13} className={light ? "text-emerald-300" : "text-emerald-600"} />
                    Compra verificada
                </p>
            </div>
        </div>
    );
}

/* Acceso al producto reseñado, con miniatura de la foto del cliente */
export function ProductChip({ review }: { review: Review }) {
    return (
        <Link
            to={`/products/details/${review.productId}`}
            className="group/chip flex items-center gap-3 rounded-xl bg-gray-50 p-2 pr-3 transition-colors duration-150 hover:bg-gray-100"
        >
            <img
                src={reviewImage(review.image, 160)}
                alt=""
                loading="lazy"
                decoding="async"
                className="h-10 w-10 shrink-0 rounded-lg object-cover"
            />
            <span className="min-w-0 flex-1">
                <span className="block text-[11px] text-gray-500">Producto comprado</span>
                <span className="block truncate text-sm font-semibold text-gray-900">{review.productNameShort}</span>
            </span>
            <ChevronRight size={16} className="shrink-0 text-gray-400 transition-transform duration-150 group-hover/chip:translate-x-0.5" />
        </Link>
    );
}

/* Tarjeta de reseña: primero el texto, sin fotos a pantalla completa */
export default function ReviewCard({ review }: { review: Review }) {
    return (
        <article className="card flex h-full flex-col gap-5 p-5 md:p-6">
            <div className="flex items-center justify-between">
                <Stars value={review.stars} />
                <span className="text-xs font-semibold tabular-nums text-gray-400">{review.stars.toFixed(1)}</span>
            </div>

            <div className="flex-1">
                <ExpandableText lines={5} className="text-[15px] leading-relaxed text-gray-700">
                    {review.comment}
                </ExpandableText>
            </div>

            <div className="space-y-4">
                <Author review={review} />
                <ProductChip review={review} />
            </div>
        </article>
    );
}
