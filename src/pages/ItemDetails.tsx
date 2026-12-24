import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Gallery } from "../components/Gallery";
import Checkpoints from "../components/Checkpoints";
import ProductPrice from "../components/item-details/ProductPrice";
import ProductConfigurator from "../components/item-details/ProductConfigurator";
import PageHeader from "../components/PageHeader";
import { productDetailsQuery } from "../api/queries";
import { MobileBuyBar, ProductReviews, ProductSpecs, SimilarProducts } from "../components/item-details/ProductExtras";
import { CATEGORIES } from "../lib/product";
import { recordProductView } from "../lib/account";
import { Crumb } from "../components/PageHeader";
import { usePageTitle } from "../lib/usePageTitle";
import NotFound from "./NotFound";
import { isApiUnavailable } from "../api";

function ItemDetailsSkeleton() {
    return (
        // min-h: ocupa al menos una pantalla para que el pie de página no asome mientras cargan los datos
        <div className="grid min-h-[100svh] content-start gap-8 md:grid-cols-12 md:gap-12" aria-busy="true" aria-label="Cargando producto">
            <div className="aspect-square animate-pulse rounded-2xl bg-gray-200/60 md:col-span-6 lg:col-span-5" />
            <div className="space-y-5 md:col-span-6 lg:col-span-7">
                <div className="h-6 w-40 animate-pulse rounded-full bg-gray-200/70" />
                <div className="h-9 w-3/4 animate-pulse rounded-xl bg-gray-200/70" />
                <div className="h-44 animate-pulse rounded-2xl bg-gray-200/60" />
                <div className="space-y-3">
                    <div className="h-10 w-2/3 animate-pulse rounded-lg bg-gray-200/60" />
                    <div className="h-10 w-1/2 animate-pulse rounded-lg bg-gray-200/60" />
                </div>
            </div>
        </div>
    );
}

export default function ItemDetails() {
    const { id } = useParams();
    const queryClient = useQueryClient();

    // Si venimos de una lista, el producto se pinta al instante con los datos cacheados
    const { data: item, error } = useQuery(productDetailsQuery(id, queryClient));
    // Solo es un 404 si la API respondió que no existe; si está caída, se muestra el aviso general y se reintenta
    const notFound = !!error && !isApiUnavailable(error) && !item;

    const minPrice = item?.prices.length ? Math.min(...item.prices.map(p => p.price)) : undefined;
    usePageTitle(
        item?.nameShort ?? (notFound ? "Página no encontrada" : undefined),
        item && minPrice !== undefined
            ? `${item.nameShort} reacondicionado desde ${minPrice} €, con 24 meses de garantía, 30 días de prueba y envío gratis.`
            : undefined,
    );

    // Para "Vistos recientemente" en Mi cuenta: una vez por producto abierto
    useEffect(() => {
        if (item) recordProductView(item);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [item?.id]);

    if (notFound) {
        return (
            <NotFound
                title="No hemos encontrado este producto"
                description="Puede que ya no esté disponible o que el enlace no sea correcto. Echa un vistazo a otros dispositivos reacondicionados."
            />
        );
    }

    if (!item) return <ItemDetailsSkeleton />;

    const category = CATEGORIES.find(c => c.id === item.category);
    const crumbs: Crumb[] = [{ label: "Inicio", to: "/" }];
    if (category) crumbs.push({ label: category.name, to: `/category/${category.id}` });
    crumbs.push({ label: item.nameShort });

    return (
        <div className="space-y-12 md:space-y-16">
            <div className="space-y-6">
                <PageHeader crumbs={crumbs} />

                <div className="grid items-start gap-8 md:grid-cols-12 md:gap-12">
                    {/* En escritorio la galería acompaña al hacer scroll */}
                    <div className="md:sticky md:top-32 md:col-span-6 lg:col-span-5">
                        <Gallery priority image_urls={item.images.map((src) => ({ src, tags: [], title: "" }))} />
                    </div>
                    <div className="md:col-span-6 lg:col-span-7">
                        <ProductPrice item={item} />
                    </div>
                </div>
            </div>

            <Checkpoints />

            <ProductSpecs item={item} />

            {/* key: reinicia la configuración al cambiar de producto */}
            <ProductConfigurator key={item.id} item={item} />

            <ProductReviews item={item} />

            <SimilarProducts item={item} />

            <MobileBuyBar item={item} />
        </div>
    );
}
