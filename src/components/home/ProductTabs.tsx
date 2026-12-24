import { useState } from "react";
import { Link } from "react-router-dom";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { productsQuery } from "../../api/queries";
import { ProductFilters } from "../../api";
import SectionHeader from "../SectionHeader";
import { Carrusel } from "../Carrusel";
import ProductItem from "../ProductItem";

const TABS: { label: string; filters: ProductFilters; link: string }[] = [
    { label: "Novedades", filters: { sort: "newest", limit: 12 }, link: "/catalog" },
    { label: "Móviles", filters: { category: 1, sort: "newest", limit: 12 }, link: "/category/1" },
    { label: "Tablets", filters: { category: 2, sort: "newest", limit: 12 }, link: "/category/2" },
    { label: "Portátiles", filters: { category: 4, sort: "newest", limit: 12 }, link: "/category/4" },
];

/* Productos destacados con pestañas: cada pestaña se pide solo al abrirla y queda en caché */
export default function ProductTabs() {
    const [active, setActive] = useState(0);
    const tab = TABS[active];

    const { data, isPending, isError, isFetching, isPlaceholderData } = useQuery({
        ...productsQuery(tab.filters),
        placeholderData: keepPreviousData,
    });

    return (
        <section>
            <SectionHeader
                eyebrow="Ofertas destacadas"
                title="Elegidos para ti"
                action={<Link to={tab.link} className="link-arrow">Ver todo <ArrowRight size={16} /></Link>}
            />

            <div role="tablist" aria-label="Categorías de productos" className="no-scrollbar -mx-4 mb-2 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
                {TABS.map((t, i) => (
                    <button
                        key={t.label}
                        role="tab"
                        aria-selected={i === active}
                        onClick={() => setActive(i)}
                        className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors duration-300 ${
                            i === active ? "bg-gray-900 text-white" : "bg-white text-gray-600 ring-1 ring-inset ring-gray-200 hover:text-gray-900"
                        }`}
                    >
                        {t.label}
                    </button>
                ))}
            </div>

            <div className={`transition-opacity duration-300 ${isFetching && isPlaceholderData ? "opacity-60" : ""}`}>
                {!isPending && !isError && data?.length === 0 ? (
                    <div className="card px-6 py-12 text-center text-sm text-gray-500">
                        Pronto habrá productos en esta categoría. <Link to="/catalog" className="font-semibold text-gray-900 underline">Ver el catálogo</Link>
                    </div>
                ) : (
                    <Carrusel format="full" itemsList={data ?? []} ElementToRender={ProductItem} isLoading={isPending || (isError && !data)} />
                )}
            </div>
        </section>
    );
}
