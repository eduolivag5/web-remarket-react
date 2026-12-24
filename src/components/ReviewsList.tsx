import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { reviewsQuery } from "../api/queries";
import ReviewsShowcase from "./reviews/ReviewsShowcase";

// Sin ordenar por estrellas en la API: la media y la distribución deben calcularse
// sobre todas las reseñas, no solo sobre las mejores (saldría una nota inflada)
const SAMPLE_LIMIT = 100;

export default function ReviewsList() {
    const { data, isPending, isError } = useQuery(reviewsQuery({ limit: SAMPLE_LIMIT }));

    // Para mostrar, las mejor valoradas primero
    const sorted = useMemo(() => data && [...data].sort((a, b) => b.stars - a.stars), [data]);

    return (
        <ReviewsShowcase
            eyebrow="Opiniones"
            title="Lo que dicen nuestros clientes"
            subtitle="Más de 15 millones de clientes ya han dado una segunda vida a la tecnología."
            reviews={sorted}
            isLoading={isPending || (isError && !data)}
        />
    );
}
