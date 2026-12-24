import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { Review } from "../../types";
import { Author, Stars } from "./ReviewCard";
import { reviewImage } from "./reviewUtils";
import ExpandableText from "../ui/ExpandableText";

/* Reseña destacada: foto del cliente + cita en serif (destaca sobre las demás, sin ocupar la pantalla) */
export default function FeaturedReview({ review, className = "" }: { review: Review; className?: string }) {
    return (
        <article className={`card grid overflow-hidden sm:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:grid-cols-2 ${className}`}>
            {/* Foto: alto acotado en móvil; en columnas acompaña al texto sin estirarse de más */}
            <div className="relative aspect-[16/10] bg-gray-100 sm:aspect-auto sm:min-h-[240px]">
                <img
                    src={reviewImage(review.image, 640)}
                    alt={`Foto de ${review.userName} con su ${review.productNameShort}`}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover"
                />
                <Link
                    to={`/products/details/${review.productId}`}
                    className="absolute bottom-3 left-3 inline-flex max-w-[calc(100%-1.5rem)] items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-gray-900 shadow-card transition-colors duration-150 hover:bg-gray-900 hover:text-white"
                >
                    <span className="truncate">{review.productNameShort}</span>
                    <ArrowUpRight size={14} className="shrink-0" />
                </Link>
            </div>

            <div className="flex flex-col gap-4 p-5 md:p-6">
                <div className="flex items-center gap-3">
                    <Stars value={review.stars} size={15} />
                    <span className="badge-neutral">Reseña destacada</span>
                </div>

                <blockquote className="relative flex-1 pl-5">
                    <span aria-hidden="true" className="absolute -top-1 left-0 font-dm-serif text-4xl leading-none text-gray-300">“</span>
                    <ExpandableText lines={4} className="font-dm-serif text-base leading-snug text-gray-900 sm:text-lg md:text-xl">
                        {review.comment}
                    </ExpandableText>
                </blockquote>

                <Author review={review} />
            </div>
        </article>
    );
}
