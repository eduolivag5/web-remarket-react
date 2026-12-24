import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useQueries } from "@tanstack/react-query";
import SectionHeader from "../SectionHeader";
import { productsQuery } from "../../api/queries";
import type { Product } from "../../types";
import { formatPrice } from "../../lib/utils";

/* Escala de la barra de precio: de 0 a 1.000 € (lo que pasa de 1.000 llega al final) */
const SCALE_MAX = 1000;

const budgets: { label: string; value: string; hint: string; to: string; min?: number; max?: number }[] = [
    { label: "Menos de", value: "200 €", hint: "Para empezar o como segundo móvil", to: "/catalog?maxPrice=200&sort=price_desc", max: 200 },
    { label: "Entre", value: "200 – 400 €", hint: "La mejor relación calidad-precio", to: "/catalog?minPrice=200&maxPrice=400", min: 200, max: 400 },
    { label: "Entre", value: "400 – 700 €", hint: "Gama alta de hace poco", to: "/catalog?minPrice=400&maxPrice=700", min: 400, max: 700 },
    { label: "Más de", value: "700 €", hint: "Lo último, al mejor precio", to: "/catalog?minPrice=700&sort=price_asc", min: 700 },
];

/* Barra 0 – 1.000 € con el tramo de la franja resaltado */
function PriceTrack({ min = 0, max = SCALE_MAX }: { min?: number; max?: number }) {
    const left = (min / SCALE_MAX) * 100;
    const width = (Math.min(max, SCALE_MAX) / SCALE_MAX) * 100 - left;
    return (
        <div aria-hidden="true" className="space-y-1.5">
            <div className="relative h-2 rounded-full bg-black/10">
                <div className="absolute inset-y-0 rounded-full bg-gray-900" style={{ left: `${left}%`, width: `${width}%` }} />
            </div>
            <div className="flex justify-between text-[10px] font-medium tabular-nums text-gray-500">
                <span>0 €</span>
                <span>500 €</span>
                <span>1.000 €+</span>
            </div>
        </div>
    );
}

type Range = { min?: number; max?: number };

const inRange = (price: number, { min, max }: Range) =>
    (min === undefined || price >= min) && (max === undefined || price <= max);

/* Modelo sin variaciones de mayúsculas ni espacios, para comparar entre franjas */
const modelKey = (p: Product) => p.nameShort.trim().toLowerCase().replace(/\s+/g, " ");

const lowestPrice = (p: Product) => Math.min(...p.prices.map(x => x.price));

/*
 * Elige un móvil por franja sin repetir modelo: un mismo modelo puede estar en varias
 * franjas según el almacenamiento o el estado. Dentro de cada franja se prefiere uno cuyo
 * precio más bajo caiga en ella (es el ejemplo más representativo) y, si no queda, otro libre.
 */
function pickFeatured(candidates: (Product[] | undefined)[]) {
    const used = new Set<string>();
    return candidates.map((list, i) => {
        const free = (list ?? []).filter(p => !used.has(modelKey(p)));
        const pick = free.find(p => inRange(lowestPrice(p), budgets[i])) ?? free[0];
        if (pick) used.add(modelKey(pick));
        return pick;
    });
}

/* El producto de ejemplo de la franja (un móvil: forma de imagen homogénea en las 4 tarjetas) */
function FeaturedProduct({ product, isPending, min, max }: Range & { product?: Product; isPending: boolean }) {
    if (isPending) {
        return (
            <div className="flex items-center gap-3 border-t border-gray-100 pt-4">
                <div className="h-14 w-14 shrink-0 animate-pulse rounded-xl bg-gray-100" />
                <div className="flex-1 space-y-2">
                    <div className="h-3 w-3/4 animate-pulse rounded bg-gray-100" />
                    <div className="h-3 w-1/3 animate-pulse rounded bg-gray-100" />
                </div>
            </div>
        );
    }
    // Ninguno en la franja: no se muestra nada
    if (!product) return null;

    // Precio "desde" dentro de la franja (un producto tiene un precio por estado)
    const prices = product.prices.map(p => p.price);
    const pricesInRange = prices.filter(p => inRange(p, { min, max }));
    const from = Math.min(...(pricesInRange.length ? pricesInRange : prices));

    return (
        <div className="flex items-center gap-3 border-t border-gray-100 pt-4">
            {/* Recuadro blanco fijo: la foto (fondo blanco) siempre ocupa el mismo espacio */}
            <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white ring-1 ring-inset ring-gray-200">
                {product.images[0] && (
                    <img src={product.images[0]} alt="" width={56} height={56} loading="lazy" decoding="async" className="h-full w-full object-contain p-1" />
                )}
            </span>
            <span className="min-w-0 flex-1">
                <span className="block text-[11px] font-medium uppercase tracking-wide text-gray-400">Por ejemplo</span>
                <span className="block truncate text-sm font-semibold text-gray-900">{product.nameShort}</span>
                <span className="block text-xs text-gray-500">desde <span className="font-semibold tabular-nums text-gray-900">{formatPrice(from)}</span></span>
            </span>
        </div>
    );
}

/* Enlaces al catálogo con filtro de precio (filtrado en el servidor) */
export default function BudgetTiles() {
    // Varios candidatos por franja (consultas pequeñas) para poder repartir sin repetir
    const results = useQueries({
        queries: budgets.map(b => productsQuery({ category: 1, minPrice: b.min, maxPrice: b.max, limit: 8 })),
    });
    const isPending = results.some(r => r.isPending);
    const featured = isPending ? [] : pickFeatured(results.map(r => r.data));

    return (
        <section>
            <SectionHeader eyebrow="Por presupuesto" title="¿Cuánto quieres gastar?" />
            <div className="grid gap-3 sm:grid-cols-2 md:gap-4 lg:grid-cols-4">
                {budgets.map((b, i) => (
                    <Link key={b.value} to={b.to} className="card-interactive group flex flex-col gap-4 p-2">
                        {/* Panel superior: rango y barra; se pone lima al pasar el ratón */}
                        <div className="flex flex-col gap-5 rounded-xl bg-gray-100 p-4 transition-colors duration-200 group-hover:bg-brand md:p-5">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <p className="text-xs font-medium text-gray-500">{b.label}</p>
                                    <p className="font-dm-serif text-3xl leading-tight tabular-nums text-gray-900">{b.value}</p>
                                </div>
                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-gray-900 transition-colors duration-150 group-hover:bg-gray-900 group-hover:text-white">
                                    <ArrowRight size={16} />
                                </span>
                            </div>
                            <PriceTrack min={b.min} max={b.max} />
                        </div>

                        <div className="flex flex-1 flex-col gap-4 px-2 pb-2">
                            <p className="text-sm text-gray-500">{b.hint}</p>
                            <div className="mt-auto">
                                <FeaturedProduct product={featured[i]} isPending={isPending} min={b.min} max={b.max} />
                            </div>
                        </div>
                    </Link>
                ))}
            </div>
        </section>
    );
}
