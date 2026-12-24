import { z } from "zod";
import { createLocalStore } from "./localStore";
import { clearCart } from "./cart";
import type { Product } from "../types";

/*
 * "Mi cuenta" sin backend: todo se guarda solo en este navegador.
 * - Datos personales que el usuario rellena
 * - Pedidos de demostración (al finalizar la compra)
 * - Productos vistos recientemente
 * - Favoritos (lista de deseos)
 */

/* Datos personales */
const ProfileSchema = z.object({
    name: z.string(),
    email: z.string(),
    phone: z.string(),
});
export type ProfileData = z.infer<typeof ProfileSchema>;

const profileStore = createLocalStore<ProfileData>("remarket:profile:v1", ProfileSchema, { name: "", email: "", phone: "" });
export const useProfile = profileStore.useStore;
export const saveProfile = (data: ProfileData) =>
    profileStore.set({ name: data.name.trim(), email: data.email.trim(), phone: data.phone.trim() });

/* Pedidos */
const OrderLineSchema = z.object({
    productId: z.string(),
    name: z.string(),
    image: z.string().optional(),
    status: z.string(),
    storage: z.number(),
    color: z.string(),
    price: z.number(),
    quantity: z.number(),
});
const OrderSchema = z.object({
    number: z.string(),
    createdAt: z.number(),
    lines: z.array(OrderLineSchema),
    total: z.number(),
    savings: z.number(),
});
export type Order = z.infer<typeof OrderSchema>;
export type OrderLine = z.infer<typeof OrderLineSchema>;

const ordersStore = createLocalStore<Order[]>("remarket:orders:v1", z.array(OrderSchema), []);
export const useOrders = ordersStore.useStore;
export const addOrder = (order: Order) => ordersStore.set(prev => [order, ...prev].slice(0, 50));

/* Vistos recientemente */
const RecentSchema = z.object({
    id: z.string(),
    name: z.string(),
    image: z.string().optional(),
    minPrice: z.number().optional(),
    viewedAt: z.number(),
});
export type RecentProduct = z.infer<typeof RecentSchema>;
const MAX_RECENT = 8;

const recentStore = createLocalStore<RecentProduct[]>("remarket:recent:v1", z.array(RecentSchema), []);
export const useRecentlyViewed = recentStore.useStore;

export function recordProductView(product: Product) {
    const prices = product.prices.map(p => p.price);
    const entry: RecentProduct = {
        id: product.id,
        name: product.nameShort,
        image: product.images[0],
        minPrice: prices.length ? Math.min(...prices) : undefined,
        viewedAt: Date.now(),
    };
    recentStore.set(prev => [entry, ...prev.filter(p => p.id !== product.id)].slice(0, MAX_RECENT));
}

export const clearRecentlyViewed = recentStore.reset;

/* Favoritos: se guarda una copia mínima del producto para pintarlo sin pedir nada a la API */
const FavoriteSchema = z.object({
    id: z.string(),
    name: z.string(),
    image: z.string().optional(),
    minPrice: z.number().optional(),
    maxPrice: z.number().optional(),
    addedAt: z.number(),
});
export type FavoriteProduct = z.infer<typeof FavoriteSchema>;
const MAX_FAVORITES = 60;

const favoritesStore = createLocalStore<FavoriteProduct[]>("remarket:favorites:v1", z.array(FavoriteSchema), []);
export const useFavorites = favoritesStore.useStore;

export function favoriteFromProduct(product: Product): FavoriteProduct {
    const prices = product.prices.map(p => p.price);
    return {
        id: product.id,
        name: product.nameShort,
        image: product.images[0],
        minPrice: prices.length ? Math.min(...prices) : undefined,
        maxPrice: prices.length ? Math.max(...prices) : undefined,
        addedAt: Date.now(),
    };
}

/* Quita un favorito; devuelve su posición para poder deshacer */
export function removeFavorite(id: string) {
    const index = favoritesStore.get().findIndex(f => f.id === id);
    favoritesStore.set(prev => prev.filter(f => f.id !== id));
    return index;
}

/* Añade (o vuelve a poner en su posición, para "Deshacer") */
export function addFavorite(entry: FavoriteProduct, index = 0) {
    favoritesStore.set(prev => {
        if (prev.some(f => f.id === entry.id)) return prev;
        const next = [...prev];
        next.splice(Math.max(0, Math.min(index, next.length)), 0, entry);
        return next.slice(0, MAX_FAVORITES);
    });
}

export const clearFavorites = favoritesStore.reset;

/* Tasaciones de "Vende tu móvil": ofertas guardadas, válidas 7 días */
const ValuationSchema = z.object({
    id: z.string(),
    productId: z.string(),
    name: z.string(),
    image: z.string().optional(),
    storage: z.number(),
    /* Resumen legible del estado declarado ("Pantalla: arañazos leves"…) */
    condition: z.array(z.string()),
    offer: z.number(),
    createdAt: z.number(),
    expiresAt: z.number(),
});
export type Valuation = z.infer<typeof ValuationSchema>;
export const VALUATION_DAYS = 7;

const valuationsStore = createLocalStore<Valuation[]>("remarket:valuations:v1", z.array(ValuationSchema), []);
export const useValuations = valuationsStore.useStore;
export const saveValuation = (v: Valuation) => valuationsStore.set(prev => [v, ...prev].slice(0, 20));
export const removeValuation = (id: string) => valuationsStore.set(prev => prev.filter(v => v.id !== id));

/* Búsquedas recientes del buscador de la cabecera */
const MAX_SEARCHES = 6;
const searchesStore = createLocalStore<string[]>("remarket:searches:v1", z.array(z.string()), []);
export const useRecentSearches = searchesStore.useStore;
export function recordSearch(term: string) {
    const t = term.trim();
    if (!t) return;
    searchesStore.set(prev => [t, ...prev.filter(s => s.toLowerCase() !== t.toLowerCase())].slice(0, MAX_SEARCHES));
}
export const removeRecentSearch = (term: string) => searchesStore.set(prev => prev.filter(s => s !== term));
export const clearRecentSearches = searchesStore.reset;

/* Borra todo lo guardado en este navegador */
export function clearAccountData() {
    profileStore.reset();
    ordersStore.reset();
    recentStore.reset();
    favoritesStore.reset();
    valuationsStore.reset();
    searchesStore.reset();
    clearCart();
}
