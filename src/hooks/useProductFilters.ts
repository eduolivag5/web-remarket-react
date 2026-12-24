import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { ProductFilters, ProductSort } from "../api";

export const SORT_OPTIONS: { value: ProductSort; label: string }[] = [
    { value: "newest", label: "Novedades" },
    { value: "price_asc", label: "Precio: menor a mayor" },
    { value: "price_desc", label: "Precio: mayor a menor" },
    { value: "name_asc", label: "Nombre: A-Z" },
];

export const PRICE_RANGES = [
    { label: "Menos de 200 €", min: undefined, max: 200 },
    { label: "200 € – 400 €", min: 200, max: 400 },
    { label: "400 € – 700 €", min: 400, max: 700 },
    { label: "Más de 700 €", min: 700, max: undefined },
] as const;

export const STORAGE_OPTIONS = [64, 128, 256, 512, 1000];

const num = (v: string | null) => (v && !Number.isNaN(Number(v)) ? Number(v) : undefined);

/**
 * Filtros del catálogo guardados en la URL (?brand=1&storage=128,256&sort=price_asc…):
 * se pueden compartir, sobreviven a recargas y el botón "atrás" funciona.
 */
export function useProductFilters(fixedInput: ProductFilters = {}) {
    const [params, setParams] = useSearchParams();

    // Solo cuentan los filtros fijos con valor (category: undefined no debe anular la URL)
    const fixed = useMemo(
        () => Object.fromEntries(Object.entries(fixedInput).filter(([, v]) => v !== undefined && v !== "")) as ProductFilters,
        [fixedInput]
    );

    const filters: ProductFilters = useMemo(() => ({
        search: params.get("search") ?? undefined,
        category: params.get("category") ?? undefined,
        brand: params.get("brand") ?? undefined,
        storage: params.get("storage") ?? undefined,
        status: num(params.get("status")),
        minPrice: num(params.get("minPrice")),
        maxPrice: num(params.get("maxPrice")),
        sort: (params.get("sort") as ProductSort) ?? undefined,
        ...fixed,
    }), [params, fixed]);

    /* Cambia uno o varios filtros (undefined los elimina) */
    const update = useCallback((changes: Record<string, string | number | undefined>) => {
        setParams(prev => {
            const next = new URLSearchParams(prev);
            Object.entries(changes).forEach(([k, v]) => {
                if (v === undefined || v === "") next.delete(k);
                else next.set(k, String(v));
            });
            return next;
        }, { replace: true });
    }, [setParams]);

    /* Añade o quita un valor de un filtro de lista (brand, storage) */
    const toggleInList = useCallback((key: "brand" | "storage", value: string | number) => {
        const current = (params.get(key) ?? "").split(",").filter(Boolean);
        const v = String(value);
        const next = current.includes(v) ? current.filter(x => x !== v) : [...current, v];
        update({ [key]: next.join(",") || undefined });
    }, [params, update]);

    const listValues = (key: "brand" | "storage") => (params.get(key) ?? "").split(",").filter(Boolean);

    const activeCount = ["search", "category", "brand", "storage", "status", "minPrice", "maxPrice"]
        .filter(k => params.get(k) && !(k in fixed)).length;

    const clear = useCallback(() => {
        setParams(prev => {
            const next = new URLSearchParams();
            const sort = prev.get("sort");
            if (sort) next.set("sort", sort);
            return next;
        }, { replace: true });
    }, [setParams]);

    return { filters, update, toggleInList, listValues, activeCount, clear };
}
