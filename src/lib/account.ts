import { z } from "zod";
import { createLocalStore } from "./localStore";
import { clearCart } from "./cart";
import type { Product } from "../types";

/*
 * "Mi cuenta" sin backend: todo se guarda solo en este navegador.
 * - Datos personales que el usuario rellena
 * - Pedidos de demostración (al finalizar la compra)
 * - Productos vistos recientemente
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

/* Borra todo lo guardado en este navegador */
export function clearAccountData() {
    profileStore.reset();
    ordersStore.reset();
    recentStore.reset();
    clearCart();
}
