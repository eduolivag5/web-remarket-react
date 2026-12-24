import { ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { Check } from "lucide-react";
import { brandsQuery } from "../../api/queries";
import { CATEGORIES, CONDITIONS, formatStorage } from "../../lib/product";
import { PRICE_RANGES, STORAGE_OPTIONS, useProductFilters } from "../../hooks/useProductFilters";

type FiltersApi = ReturnType<typeof useProductFilters>;

interface FiltersPanelProps {
    api: FiltersApi;
    /* En la página de una categoría no se muestra el filtro de categoría */
    showCategory?: boolean;
}

function FilterGroup({ title, children }: { title: string; children: ReactNode }) {
    return (
        <fieldset className="space-y-3 border-b border-gray-100 pb-5 last:border-0 last:pb-0">
            <legend className="mb-3 text-sm font-semibold text-gray-900">{title}</legend>
            {children}
        </fieldset>
    );
}

/* Fila con casilla; la descripción opcional va siempre debajo del nombre (todas alineadas) */
function CheckRow({ checked, onChange, children, description }: { checked: boolean; onChange: () => void; children: ReactNode; description?: string }) {
    return (
        <button
            type="button"
            role="checkbox"
            aria-checked={checked}
            onClick={onChange}
            className={`flex w-full gap-3 rounded-lg py-1 text-left text-sm text-gray-700 hover:text-gray-900 ${description ? "items-start" : "items-center"}`}
        >
            <span
                aria-hidden="true"
                className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-md border transition-colors duration-300 ${description ? "mt-px" : ""} ${
                    checked ? "border-brand bg-brand text-gray-900" : "border-gray-300 bg-white"
                }`}
            >
                {checked && <Check size={12} strokeWidth={3} />}
            </span>
            <span className="min-w-0 flex-1">
                <span className="block leading-5">{children}</span>
                {description && <span className="block text-xs leading-4 text-gray-400">{description}</span>}
            </span>
        </button>
    );
}

const chip = (active: boolean) =>
    `rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors duration-300 ${
        active ? "border-brand bg-brand text-gray-900" : "border-gray-200 bg-white text-gray-700 hover:border-gray-400"
    }`;

export default function FiltersPanel({ api, showCategory = true }: FiltersPanelProps) {
    const { filters, update, toggleInList, listValues } = api;
    const category = filters.category ? String(filters.category) : undefined;

    // Las marcas dependen de la categoría (la API las agrupa así)
    const { data: brands } = useQuery(brandsQuery(category));

    const selectedBrands = listValues("brand");
    const selectedStorages = listValues("storage");

    return (
        <div className="space-y-5">
            {showCategory && (
                <FilterGroup title="Categoría">
                    <div className="flex flex-wrap gap-2">
                        <button type="button" className={chip(!category)} onClick={() => update({ category: undefined, brand: undefined })}>
                            Todas
                        </button>
                        {CATEGORIES.map((c) => (
                            <button
                                key={c.id}
                                type="button"
                                className={chip(category === String(c.id))}
                                onClick={() => update({ category: c.id, brand: undefined })}
                            >
                                {c.name}
                            </button>
                        ))}
                    </div>
                </FilterGroup>
            )}

            {category && brands && brands.length > 0 && (
                <FilterGroup title="Marca">
                    <div className="space-y-1">
                        {brands.map((b) => (
                            <CheckRow
                                key={b.id}
                                checked={selectedBrands.includes(String(b.id))}
                                onChange={() => toggleInList("brand", b.id)}
                            >
                                {b.marca}
                            </CheckRow>
                        ))}
                    </div>
                </FilterGroup>
            )}

            <FilterGroup title="Precio">
                <div className="space-y-1">
                    {PRICE_RANGES.map((r) => {
                        const active = filters.minPrice === r.min && filters.maxPrice === r.max;
                        return (
                            <CheckRow
                                key={r.label}
                                checked={active}
                                onChange={() => update(active
                                    ? { minPrice: undefined, maxPrice: undefined }
                                    : { minPrice: r.min, maxPrice: r.max })}
                            >
                                {r.label}
                            </CheckRow>
                        );
                    })}
                </div>
            </FilterGroup>

            <FilterGroup title="Estado">
                <div className="space-y-2">
                    {CONDITIONS.map((c) => (
                        <CheckRow
                            key={c.id}
                            checked={filters.status === c.id}
                            onChange={() => update({ status: filters.status === c.id ? undefined : c.id })}
                            description={c.hint}
                        >
                            {c.name}
                        </CheckRow>
                    ))}
                </div>
            </FilterGroup>

            <FilterGroup title="Almacenamiento">
                <div className="flex flex-wrap gap-2">
                    {STORAGE_OPTIONS.map((s) => (
                        <button
                            key={s}
                            type="button"
                            className={chip(selectedStorages.includes(String(s)))}
                            onClick={() => toggleInList("storage", s)}
                        >
                            {formatStorage(s)}
                        </button>
                    ))}
                </div>
            </FilterGroup>
        </div>
    );
}
