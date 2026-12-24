import { useEffect, useRef, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { ArrowDownAZ, ArrowDownWideNarrow, ArrowUpNarrowWide, SlidersHorizontal, Sparkles, X } from "lucide-react";
import { productsQuery } from "../../api/queries";
import { ProductFilters, ProductSort } from "../../api";
import { CONDITIONS, formatStorage } from "../../lib/product";
import { PRICE_RANGES, SORT_OPTIONS, useProductFilters } from "../../hooks/useProductFilters";
import ProductsGrid from "../ProductsGrid";
import Select, { SelectOption } from "../ui/Select";
import FiltersPanel from "./FiltersPanel";
import { useStickyFit } from "../../hooks/useStickyFit";

const SORT_ICONS: Partial<Record<ProductSort, typeof Sparkles>> = {
    newest: Sparkles,
    price_asc: ArrowUpNarrowWide,
    price_desc: ArrowDownWideNarrow,
    name_asc: ArrowDownAZ,
};

const sortOptions: SelectOption<ProductSort>[] = SORT_OPTIONS.map(({ value, label }) => {
    const Icon = SORT_ICONS[value];
    return { value, label, icon: Icon && <Icon size={16} /> };
});

interface ProductBrowserProps {
    /* Filtros fijos de la página (p. ej. la categoría), no editables por el usuario */
    fixed?: ProductFilters;
    showCategoryFilter?: boolean;
}

export default function ProductBrowser({ fixed, showCategoryFilter = true }: ProductBrowserProps) {
    // 128px = bajo la cabecera fija (top-32)
    const asideRef = useRef<HTMLElement>(null);
    useStickyFit(asideRef, 128);
    const api = useProductFilters(fixed);
    const { filters, update, activeCount, clear, listValues } = api;
    const [mobileOpen, setMobileOpen] = useState(false);

    // keepPreviousData: al cambiar un filtro se mantiene el listado anterior
    // (atenuado) hasta que llega el nuevo, en vez de volver a mostrar esqueletos
    const { data, isPending, isError, isFetching, isPlaceholderData } = useQuery({
        ...productsQuery(filters),
        placeholderData: keepPreviousData,
    });

    // Bloquea el scroll de fondo con el panel de filtros abierto en móvil
    useEffect(() => {
        document.body.style.overflow = mobileOpen ? "hidden" : "";
        return () => { document.body.style.overflow = ""; };
    }, [mobileOpen]);

    /* Etiquetas de los filtros activos, cada una se puede quitar */
    const chips: { label: string; remove: () => void }[] = [];
    if (filters.search && !fixed?.search) chips.push({ label: `“${filters.search}”`, remove: () => update({ search: undefined }) });
    const brandCount = listValues("brand").length;
    if (brandCount) chips.push({ label: `Marca (${brandCount})`, remove: () => update({ brand: undefined }) });
    const range = PRICE_RANGES.find(r => r.min === filters.minPrice && r.max === filters.maxPrice);
    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
        chips.push({ label: range?.label ?? "Precio", remove: () => update({ minPrice: undefined, maxPrice: undefined }) });
    }
    if (filters.status) {
        const c = CONDITIONS.find(c => c.id === filters.status);
        chips.push({ label: c?.name ?? "Estado", remove: () => update({ status: undefined }) });
    }
    listValues("storage").forEach(s => chips.push({
        label: formatStorage(Number(s)),
        remove: () => api.toggleInList("storage", s),
    }));

    const count = data?.length ?? 0;

    return (
        <div className="grid items-start gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
            {/* Filtros: barra lateral fija en escritorio, siempre entera y sin scroll interno (ver useStickyFit) */}
            <aside ref={asideRef} className="card sticky top-32 hidden p-5 lg:block" aria-label="Filtros">
                <div className="mb-5 flex items-center justify-between">
                    <h2 className="font-semibold text-gray-900">Filtros</h2>
                    {activeCount > 0 && (
                        <button onClick={clear} className="text-xs font-semibold text-emerald-700 hover:text-emerald-800">
                            Limpiar
                        </button>
                    )}
                </div>
                <FiltersPanel api={api} showCategory={showCategoryFilter} />
            </aside>

            <div className="min-w-0 space-y-4">
                {/* Barra de herramientas */}
                <div className="flex flex-wrap items-center gap-3">
                    <button
                        onClick={() => setMobileOpen(true)}
                        className="btn-secondary h-11 px-4 py-0 lg:hidden"
                    >
                        <SlidersHorizontal size={16} />
                        Filtros
                        {activeCount > 0 && (
                            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-gray-900 px-1 text-[11px] text-white">
                                {activeCount}
                            </span>
                        )}
                    </button>

                    <p className="text-sm text-gray-500" aria-live="polite">
                        {isPending ? "Cargando…" : (
                            <><span className="font-semibold text-gray-900">{count}</span> {count === 1 ? "producto" : "productos"}</>
                        )}
                    </p>

                    <Select
                        label="Ordenar por"
                        prefix="Ordenar por"
                        align="end"
                        className="ml-auto"
                        value={filters.sort ?? "newest"}
                        options={sortOptions}
                        onChange={(sort) => update({ sort: sort === "newest" ? undefined : sort })}
                    />
                </div>

                {chips.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2">
                        {chips.map((c) => (
                            <button
                                key={c.label}
                                onClick={c.remove}
                                className="inline-flex items-center gap-1.5 rounded-full bg-gray-900 py-1.5 pl-3 pr-2 text-xs font-semibold text-white hover:bg-gray-700"
                            >
                                {c.label}
                                <X size={13} aria-label="Quitar filtro" />
                            </button>
                        ))}
                        <button onClick={clear} className="text-xs font-semibold text-gray-500 hover:text-gray-900">
                            Quitar todos
                        </button>
                    </div>
                )}

                <div className={`transition-opacity duration-300 ${isFetching && isPlaceholderData ? "opacity-60" : "opacity-100"}`}>
                    <ProductsGrid
                        productsList={data}
                        isLoading={isPending || (isError && !data)}
                        showCount={false}
                        onReset={activeCount > 0 ? clear : undefined}
                    />
                </div>
            </div>

            {/* Filtros: panel a pantalla completa en móvil */}
            {mobileOpen && (
                <div className="fixed inset-0 z-[60] flex flex-col bg-white lg:hidden" role="dialog" aria-modal="true" aria-label="Filtros">
                    <div className="flex h-14 items-center justify-between border-b border-gray-100 px-4">
                        <h2 className="font-semibold text-gray-900">Filtros</h2>
                        <button onClick={() => setMobileOpen(false)} className="btn-icon h-9 w-9" aria-label="Cerrar">
                            <X size={18} />
                        </button>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4">
                        <FiltersPanel api={api} showCategory={showCategoryFilter} />
                    </div>
                    <div className="flex gap-2 border-t border-gray-100 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
                        <button onClick={clear} className="btn-secondary flex-1">Limpiar</button>
                        <button onClick={() => setMobileOpen(false)} className="btn-primary flex-[2]">
                            Ver {isPending ? "" : count} productos
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
