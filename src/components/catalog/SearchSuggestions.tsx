import { ReactNode, useEffect, useMemo, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { ArrowRight, Clock, LayoutGrid, Search, Tag, TrendingUp, X } from "lucide-react";
import { productsQuery } from "../../api/queries";
import { Product } from "../../types";
import { removeRecentSearch, useRecentSearches } from "../../lib/account";
import { CATEGORIES, priceRange } from "../../lib/product";
import { popularBrands, popularSearches } from "../../data/search";
import { cn, formatPrice } from "../../lib/utils";

/* Una opción del desplegable: se navega con las flechas y se elige con Enter o clic */
export type Suggestion =
    | { kind: "product"; id: string; product: Product }
    | { kind: "term"; id: string; term: string; recent?: boolean; popular?: boolean }
    | { kind: "link"; id: string; label: string; to: string; type: "category" | "brand" }
    | { kind: "all"; id: string; term: string };

const MIN_PRODUCT_CHARS = 2;
const PRODUCT_LIMIT = 6;

/* Sin tildes ni mayúsculas: "portatil" encuentra "Portátiles" */
export const normalize = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

function useDebounced<T>(value: T, ms: number) {
    const [debounced, setDebounced] = useState(value);
    useEffect(() => {
        const t = setTimeout(() => setDebounced(value), ms);
        return () => clearTimeout(t);
    }, [value, ms]);
    return debounced;
}

/* Calcula las sugerencias para lo escrito: recientes y populares si está vacío; categorías, marcas y productos si no */
export function useSuggestions(text: string, enabled: boolean) {
    const term = text.trim();
    const debounced = useDebounced(term, 200);
    const recent = useRecentSearches();
    const searchProducts = enabled && debounced.length >= MIN_PRODUCT_CHARS;

    const { data: products, isFetching, isPending } = useQuery({
        ...productsQuery({ search: debounced, limit: PRODUCT_LIMIT }),
        enabled: searchProducts,
        placeholderData: keepPreviousData,
    });

    const options = useMemo<Suggestion[]>(() => {
        if (!term) {
            return [
                ...recent.map(t => ({ kind: "term" as const, id: `recent-${t}`, term: t, recent: true })),
                ...popularSearches
                    .filter(p => !recent.some(r => r.toLowerCase() === p.toLowerCase()))
                    .map(t => ({ kind: "term" as const, id: `popular-${t}`, term: t, popular: true })),
            ];
        }

        const q = normalize(term);
        const links: Suggestion[] = [
            ...CATEGORIES.filter(c => normalize(c.name).includes(q)).map(c => ({
                kind: "link" as const, id: `cat-${c.id}`, label: c.name, to: `/category/${c.id}`, type: "category" as const,
            })),
            ...popularBrands.filter(b => normalize(b.name).startsWith(q)).map(b => ({
                kind: "link" as const, id: `brand-${b.name}`, label: b.name, to: b.to, type: "brand" as const,
            })),
        ];

        // Solo se muestran productos que corresponden a lo escrito ahora (o a la búsqueda anterior mientras carga)
        const productOptions: Suggestion[] = term.length >= MIN_PRODUCT_CHARS
            ? (products ?? []).map(p => ({ kind: "product" as const, id: `product-${p.id}`, product: p }))
            : [];

        return [...links, ...productOptions, { kind: "all" as const, id: "all", term }];
    }, [term, recent, products]);

    const loading = searchProducts && (isPending || isFetching || debounced !== term);
    return { options, term, loading, noProducts: searchProducts && !loading && (products?.length ?? 0) === 0 };
}

/* Resalta la parte del texto que coincide con lo escrito */
function Highlight({ text, query }: { text: string; query: string }) {
    const index = query ? normalize(text).indexOf(normalize(query)) : -1;
    if (index < 0) return <>{text}</>;
    return (
        <>
            {text.slice(0, index)}
            <mark className="bg-transparent font-bold text-gray-900">{text.slice(index, index + query.length)}</mark>
            {text.slice(index + query.length)}
        </>
    );
}

interface PanelProps {
    listId: string;
    options: Suggestion[];
    term: string;
    loading: boolean;
    noProducts: boolean;
    activeIndex: number;
    setActiveIndex: (i: number) => void;
    onChoose: (option: Suggestion) => void;
    onPrefetch: (id: string) => void;
}

export const optionDomId = (listId: string, option: Suggestion) => `${listId}-${option.id.replace(/[^a-zA-Z0-9-]/g, "_")}`;

/* Desplegable de sugerencias (patrón ARIA combobox + listbox; el foco se queda en el campo) */
export function SuggestionsPanel({ listId, options, term, loading, noProducts, activeIndex, setActiveIndex, onChoose, onPrefetch }: PanelProps) {
    const indexOf = (o: Suggestion) => options.indexOf(o);

    const optionProps = (o: Suggestion) => ({
        id: optionDomId(listId, o),
        role: "option" as const,
        "aria-selected": indexOf(o) === activeIndex,
        onMouseMove: () => indexOf(o) !== activeIndex && setActiveIndex(indexOf(o)),
        onClick: () => onChoose(o),
    });

    const rowClass = (o: Suggestion) => cn(
        "flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2 transition-colors duration-150",
        indexOf(o) === activeIndex ? "bg-gray-100" : "",
    );

    if (!term) {
        const recent = options.filter(o => o.kind === "term" && o.recent);
        const popular = options.filter(o => o.kind === "term" && o.popular);
        return (
            <div className="space-y-4 p-3">
                {recent.length > 0 && (
                    <Group title="Búsquedas recientes">
                        {recent.map(o => o.kind === "term" && (
                            <li key={o.id} {...optionProps(o)} className={cn(rowClass(o), "group py-2 text-sm text-gray-700")}>
                                <Clock size={16} className="shrink-0 text-gray-400" aria-hidden="true" />
                                <span className="min-w-0 flex-1 truncate">{o.term}</span>
                                <button
                                    type="button"
                                    tabIndex={-1}
                                    onClick={(e) => { e.stopPropagation(); removeRecentSearch(o.term); }}
                                    aria-label={`Quitar «${o.term}» de las búsquedas recientes`}
                                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-gray-400 opacity-0 transition-[opacity,color] duration-300 hover:bg-white hover:text-gray-900 group-hover:opacity-100 group-aria-selected:opacity-100"
                                >
                                    <X size={14} />
                                </button>
                            </li>
                        ))}
                    </Group>
                )}
                <Group title="Lo más buscado" icon={<TrendingUp size={13} />} flex>
                    {popular.map(o => o.kind === "term" && (
                        <li
                            key={o.id}
                            {...optionProps(o)}
                            className={cn(
                                "cursor-pointer rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors duration-150",
                                indexOf(o) === activeIndex ? "border-gray-900 bg-gray-900 text-white" : "border-gray-200 text-gray-700",
                            )}
                        >
                            {o.term}
                        </li>
                    ))}
                </Group>
            </div>
        );
    }

    const links = options.filter(o => o.kind === "link");
    const products = options.filter(o => o.kind === "product");
    const all = options.find(o => o.kind === "all");

    return (
        <div className="p-2">
            {links.length > 0 && (
                <Group title="Categorías y marcas" className="mb-2 px-1 pt-1">
                    {links.map(o => o.kind === "link" && (
                        <li key={o.id} {...optionProps(o)} className={cn(rowClass(o), "text-sm")}>
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-gray-900">
                                {o.type === "category" ? <LayoutGrid size={16} /> : <Tag size={16} />}
                            </span>
                            <span className="min-w-0 flex-1 truncate text-gray-700"><Highlight text={o.label} query={term} /></span>
                            <span className="shrink-0 text-xs text-gray-400">{o.type === "category" ? "Categoría" : "Marca"}</span>
                        </li>
                    ))}
                </Group>
            )}

            {/* Si coincide una categoría o marca pero ningún producto, no se muestra "No hay productos" */}
            {term.length >= MIN_PRODUCT_CHARS && !(noProducts && links.length > 0) && (
                <Group title="Productos" className="px-1 pt-1">
                    {products.length === 0 && loading
                        ? Array.from({ length: 3 }, (_, i) => (
                            <li key={i} aria-hidden="true" className="flex items-center gap-3 px-3 py-2">
                                <span className="h-11 w-11 shrink-0 animate-pulse rounded-lg bg-gray-100" />
                                <span className="h-4 flex-1 animate-pulse rounded bg-gray-100" />
                            </li>
                        ))
                        : products.map(o => {
                            if (o.kind !== "product") return null;
                            const { min } = priceRange(o.product);
                            return (
                                <li
                                    key={o.id}
                                    {...optionProps(o)}
                                    onMouseEnter={() => onPrefetch(o.product.id)}
                                    className={cn(rowClass(o), loading && "opacity-60")}
                                >
                                    <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-50 p-1">
                                        <img src={o.product.images[0]} alt="" width={44} height={44} className="h-full w-full object-contain mix-blend-multiply" />
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate text-sm text-gray-700"><Highlight text={o.product.nameShort} query={term} /></span>
                                        <span className="block text-xs text-gray-400">{CATEGORIES.find(c => c.id === o.product.category)?.name ?? "Reacondicionado"}</span>
                                    </span>
                                    <span className="shrink-0 text-right text-xs text-gray-500">
                                        Desde <span className="block text-sm font-bold tabular-nums text-gray-900">{formatPrice(min)}</span>
                                    </span>
                                </li>
                            );
                        })}
                    {noProducts && (
                        <li className="px-3 py-3 text-sm text-gray-500" aria-hidden="true">
                            No hay productos que coincidan con «{term}».
                        </li>
                    )}
                </Group>
            )}

            {all && (
                <ul role="presentation" className="mt-2 border-t border-gray-100 pt-2">
                    <li {...optionProps(all)} className={cn(rowClass(all), "text-sm font-semibold text-gray-900")}>
                        <Search size={16} className="shrink-0" aria-hidden="true" />
                        <span className="min-w-0 flex-1 truncate">Ver todos los resultados para «{term}»</span>
                        <ArrowRight size={16} className="shrink-0" aria-hidden="true" />
                    </li>
                </ul>
            )}
        </div>
    );
}

function Group({ title, icon, flex, className, children }: { title: string; icon?: ReactNode; flex?: boolean; className?: string; children: ReactNode }) {
    return (
        <div role="group" aria-label={title} className={className}>
            <p className="mb-1.5 flex items-center gap-1.5 px-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-400">
                {icon}{title}
            </p>
            <ul role="presentation" className={flex ? "flex flex-wrap gap-2 px-2 pb-1" : "space-y-0.5"}>{children}</ul>
        </div>
    );
}
