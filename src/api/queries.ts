import { QueryClient, queryOptions } from "@tanstack/react-query";
import {
    getAllSalesStatus,
    getBrandsByCategory,
    getCategoryInfo,
    getProductDetailsById,
    getReviews,
    ProductFilters,
    ReviewFilters,
    searchProducts
} from ".";
import { Category, Product } from "../types";

const MINUTE = 60 * 1000;

/**
 * Claves de caché estructuradas: incluyen todos los parámetros de la consulta,
 * así dos búsquedas distintas nunca comparten caché y React Query puede
 * invalidar por prefijo (p. ej. todas las listas de productos).
 */
export const queryKeys = {
    products: {
        all: ["products"] as const,
        list: (filters: ProductFilters) => ["products", "list", filters] as const,
        detail: (id?: string) => ["products", "detail", id] as const,
    },
    reviews: (filters: ReviewFilters) => ["reviews", filters] as const,
    category: (id?: string) => ["categories", id] as const,
    brands: (categoryId?: Category["id"] | string) => ["brands", String(categoryId)] as const,
    salesStatus: ["sales-status"] as const,
};

/* Normaliza los filtros para que "Apple" y "apple" compartan caché */
function normalizeFilters(filters: ProductFilters): ProductFilters {
    const normalized: ProductFilters = { ...filters };
    if (normalized.tags) normalized.tags = normalized.tags.trim().toLowerCase();
    if (normalized.search) normalized.search = normalized.search.trim();
    if (normalized.category !== undefined) normalized.category = String(normalized.category);
    return normalized;
}

export function productsQuery(filters: ProductFilters = {}) {
    const normalized = normalizeFilters(filters);
    return queryOptions({
        queryKey: queryKeys.products.list(normalized),
        queryFn: ({ signal }) => searchProducts(normalized, signal),
        staleTime: 5 * MINUTE,
    });
}

export function productDetailsQuery(id: string | undefined, queryClient?: QueryClient) {
    return queryOptions<Product, Error, Product, ReturnType<typeof queryKeys.products.detail>>({
        queryKey: queryKeys.products.detail(id),
        queryFn: ({ signal }) => getProductDetailsById(id, signal),
        enabled: !!id,
        staleTime: 5 * MINUTE,
        // Si el producto ya está en alguna lista cacheada, se pinta al instante
        // mientras se revalida en segundo plano.
        placeholderData: () => (queryClient ? findCachedProduct(queryClient, id) : undefined),
    });
}

export function reviewsQuery(filters: ReviewFilters = {}) {
    return queryOptions({
        queryKey: queryKeys.reviews(filters),
        queryFn: ({ signal }) => getReviews(filters, signal),
        staleTime: 10 * MINUTE,
    });
}

/* Datos casi estáticos: se piden una vez por sesión */

export function categoryQuery(id?: string) {
    return queryOptions({
        queryKey: queryKeys.category(id),
        queryFn: ({ signal }) => getCategoryInfo(id, signal),
        enabled: !!id,
        staleTime: Infinity,
    });
}

export function brandsQuery(categoryId?: Category["id"] | string) {
    return queryOptions({
        queryKey: queryKeys.brands(categoryId),
        queryFn: ({ signal }) => getBrandsByCategory(categoryId, signal),
        enabled: categoryId !== undefined && categoryId !== "",
        staleTime: Infinity,
    });
}

export const salesStatusQuery = queryOptions({
    queryKey: queryKeys.salesStatus,
    queryFn: ({ signal }) => getAllSalesStatus(signal),
    staleTime: Infinity,
});

/* Busca un producto por id en todas las listas de productos cacheadas */
function findCachedProduct(queryClient: QueryClient, id?: string): Product | undefined {
    if (!id) return undefined;
    const lists = queryClient.getQueriesData<Product[]>({
        queryKey: [...queryKeys.products.all, "list"],
    });
    for (const [, list] of lists) {
        const found = list?.find(p => p.id === id);
        if (found) return found;
    }
    return undefined;
}

/* Precarga el detalle de un producto (p. ej. al pasar el ratón por encima) */
export function prefetchProductDetails(queryClient: QueryClient, id: string) {
    return queryClient.prefetchQuery(productDetailsQuery(id));
}
