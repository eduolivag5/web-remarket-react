import { z } from "zod";
import {
    BrandsListSchema,
    CategoriesListSchema,
    Category,
    CategorySchema,
    Product,
    ProductSchema,
    ProductsListSchema,
    ReviewsListSchema,
    StatusListSchema
} from "../types";

const API_ENDPOINT = import.meta.env.VITE_API_URL;

/**
 * Error de la API con su causa:
 * - "unavailable": no hay conexión, el servidor no responde o devuelve 5xx (502, 504…). Merece reintentar.
 * - "client": la API responde pero rechaza la petición (4xx, id inválido, datos inesperados). Reintentar no sirve.
 */
export class ApiError extends Error {
    constructor(message: string, public readonly kind: "unavailable" | "client", public readonly status?: number) {
        super(message);
        this.name = "ApiError";
    }
}

export const isApiUnavailable = (error: unknown) => error instanceof ApiError && error.kind === "unavailable";

type QueryValue = string | number | boolean | undefined | null;
type QueryParams = Record<string, QueryValue>;

/**
 * Petición GET genérica a la API: construye la query string (omitiendo valores vacíos),
 * permite cancelar con AbortSignal (React Query lo pasa al abandonar la página)
 * y valida la respuesta con zod.
 */
async function apiGet<T extends z.ZodTypeAny>(
    path: string,
    schema: T,
    errorMessage: string,
    params: QueryParams = {},
    signal?: AbortSignal
): Promise<z.infer<T>> {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
        if (value !== undefined && value !== null && value !== "") {
            search.append(key, String(value));
        }
    }
    const qs = search.toString();
    const url = `${API_ENDPOINT}/${path}${qs ? `?${qs}` : ""}`;

    let response: Response;
    try {
        response = await fetch(url, { signal });
    } catch (err) {
        // Dejamos pasar la cancelación tal cual para que React Query la reconozca
        if ((err as Error)?.name === "AbortError") throw err;
        throw new ApiError(errorMessage, "unavailable");
    }

    if (!response.ok) {
        throw new ApiError(errorMessage, response.status >= 500 ? "unavailable" : "client", response.status);
    }

    let data;
    try {
        data = await response.json();
    } catch {
        // Respuesta que no es JSON (p. ej. la página de error de un proxy)
        throw new ApiError(errorMessage, "unavailable", response.status);
    }

    if (data.error) {
        throw new ApiError(data.message || errorMessage, "client", response.status);
    }

    const result = schema.safeParse(data.data);

    if (!result.success) {
        console.error(result.error);
        throw new ApiError(errorMessage, "client", response.status);
    }

    return result.data;
}

/* PRODUCTOS */

export type ProductSort = "newest" | "oldest" | "name_asc" | "name_desc" | "price_asc" | "price_desc";

export interface ProductFilters {
    search?: string;
    category?: string | number;
    brand?: string | number;
    tags?: string;
    colors?: string;
    storage?: string;
    minPrice?: number;
    maxPrice?: number;
    status?: number;
    sort?: ProductSort;
    limit?: number;
    page?: number;
}

/**
 * Busca productos aplicando los filtros en el servidor.
 * Por defecto pide minPrice=0, lo que hace que la API devuelva solo productos
 * que tienen al menos un precio (antes se filtraba en el cliente, y con `limit`
 * eso podía devolver menos productos de los pedidos).
 */
export async function searchProducts(filters: ProductFilters = {}, signal?: AbortSignal) {
    const params: QueryParams = { minPrice: 0, ...filters };

    const products = await apiGet(
        "products", ProductsListSchema, "Error al obtener los productos", params, signal
    );

    // Salvaguarda por si la API no aplicase el filtro de precio
    return products.filter(product => product.prices.length > 0);
}

export function getProductDetailsById(id?: string, signal?: AbortSignal): Promise<Product> {
    return apiGet("products", ProductSchema, "Error al obtener el producto", { id }, signal);
}

/* REVIEWS */

export interface ReviewFilters {
    product?: string;
    minStars?: number;
    maxStars?: number;
    withImage?: boolean;
    sort?: "stars_desc" | "stars_asc";
    limit?: number;
    page?: number;
}

export function getReviews(filters: ReviewFilters = {}, signal?: AbortSignal) {
    return apiGet(
        "reviews", ReviewsListSchema, "Error al obtener las reviews.", { ...filters }, signal
    );
}

/* CATEGORÍAS */

export function getAllCategories(signal?: AbortSignal) {
    return apiGet("categories", CategoriesListSchema, "Error al obtener las categorias.", {}, signal);
}

export function getCategoryInfo(id?: string, signal?: AbortSignal) {
    return apiGet("categories", CategorySchema, "Error al obtener la categoria.", { id }, signal);
}

/* MARCAS */

export function getBrandsByCategory(idCategory?: Category["id"] | string, signal?: AbortSignal) {
    return apiGet(
        "brands", BrandsListSchema, "Error al obtener las marcas.", { category: idCategory }, signal
    );
}

/* ESTADOS DE VENTA */

export function getAllSalesStatus(signal?: AbortSignal) {
    return apiGet("phone_status", StatusListSchema, "Error al obtener los estados de venta.", {}, signal);
}
