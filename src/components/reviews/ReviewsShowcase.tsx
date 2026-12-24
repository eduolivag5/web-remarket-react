import { Review } from "../../types";
import SectionHeader from "../SectionHeader";
import ReviewCard from "./ReviewCard";
import ReviewSummary from "./ReviewSummary";
import FeaturedReview from "./FeaturedReview";
import { pickFeatured } from "./reviewUtils";

interface ReviewsShowcaseProps {
    reviews: Review[] | undefined;
    isLoading: boolean;
    eyebrow?: string;
    title: string;
    subtitle?: string;
    /* Máximo de tarjetas bajo la destacada */
    maxCards?: number;
}

function ShowcaseSkeleton() {
    const block = "animate-pulse rounded-2xl bg-gray-200/60";
    return (
        <div className="grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)]" aria-hidden="true">
            <div className={`${block} h-80`} />
            <div className={`${block} h-80`} />
            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => <div key={i} className={`${block} h-64`} />)}
            </div>
        </div>
    );
}

/* Sección de reseñas: resumen + destacada arriba, resto en cuadrícula */
export default function ReviewsShowcase({ reviews, isLoading, eyebrow, title, subtitle, maxCards = 8 }: ReviewsShowcaseProps) {
    if (!isLoading && (!reviews || reviews.length === 0)) return null;

    const featured = reviews ? pickFeatured(reviews) : undefined;
    const rest = (reviews ?? []).filter((r) => r.id !== featured?.id).slice(0, maxCards);

    return (
        <section>
            <SectionHeader eyebrow={eyebrow} title={title} subtitle={subtitle} />

            {isLoading || !reviews || !featured ? (
                <ShowcaseSkeleton />
            ) : (
                <div className="grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
                    <ReviewSummary reviews={reviews} />
                    <FeaturedReview review={featured} />

                    {rest.length > 0 && (
                        // Móvil: fila deslizable; escritorio: cuadrícula
                        <div className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 lg:col-span-2 lg:grid-cols-4">
                            {rest.map((r) => (
                                <div key={r.id} className="w-[82%] shrink-0 snap-start sm:w-auto">
                                    <ReviewCard review={r} />
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </section>
    );
}
