import { useSyncExternalStore } from "react";
import { z } from "zod";

/*
 * Cesta guardada en el navegador (localStorage), sin backend.
 * Es un store externo mínimo leído con useSyncExternalStore: todos los
 * componentes que usan la cesta se actualizan a la vez, también entre pestañas.
 */

const STORAGE_KEY = "remarket:cart:v1";
export const MAX_QUANTITY = 5;

const CartItemSchema = z.object({
    id: z.string(),
    productId: z.string(),
    name: z.string(),
    image: z.string().optional(),
    status: z.string(),
    battery: z.string(),
    storage: z.number(),
    color: z.string(),
    price: z.number(),
    /* Precio de referencia "nuevo" para calcular el ahorro */
    referencePrice: z.number().optional(),
    quantity: z.number().int().min(1).max(MAX_QUANTITY),
    addedAt: z.number(),
});

export type CartItem = z.infer<typeof CartItemSchema>;
export type NewCartItem = Omit<CartItem, "id" | "quantity" | "addedAt">;

function load(): CartItem[] {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return [];
        // Si los datos guardados no son válidos (versión antigua, editados a mano…), se descartan
        const parsed = z.array(CartItemSchema).safeParse(JSON.parse(raw));
        return parsed.success ? parsed.data : [];
    } catch {
        return [];
    }
}

let items: CartItem[] = typeof window === "undefined" ? [] : load();
const listeners = new Set<() => void>();

function commit(next: CartItem[]) {
    items = next;
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
        // Modo privado o almacenamiento lleno: la cesta sigue funcionando en memoria
    }
    listeners.forEach(l => l());
}

function subscribe(listener: () => void) {
    listeners.add(listener);
    // Cambios hechos en otra pestaña
    const onStorage = (e: StorageEvent) => {
        if (e.key === STORAGE_KEY) {
            items = load();
            listener();
        }
    };
    window.addEventListener("storage", onStorage);
    return () => {
        listeners.delete(listener);
        window.removeEventListener("storage", onStorage);
    };
}

/* Misma configuración = misma línea de la cesta */
const lineId = (i: NewCartItem) => [i.productId, i.status, i.battery, i.storage, i.color].join("|");

export function addToCart(input: NewCartItem) {
    const id = lineId(input);
    const existing = items.find(i => i.id === id);
    if (existing) {
        const quantity = Math.min(MAX_QUANTITY, existing.quantity + 1);
        commit(items.map(i => (i.id === id ? { ...i, ...input, quantity } : i)));
        return { quantity, limitReached: existing.quantity >= MAX_QUANTITY };
    }
    commit([...items, { ...input, id, quantity: 1, addedAt: Date.now() }]);
    return { quantity: 1, limitReached: false };
}

export function setQuantity(id: string, quantity: number) {
    const q = Math.max(1, Math.min(MAX_QUANTITY, Math.round(quantity)));
    commit(items.map(i => (i.id === id ? { ...i, quantity: q } : i)));
}

/* Devuelve la posición que tenía la línea, para poder deshacer */
export function removeFromCart(id: string) {
    const index = items.findIndex(i => i.id === id);
    commit(items.filter(i => i.id !== id));
    return index;
}

/* Vuelve a añadir una línea eliminada en su posición original (para "Deshacer") */
export function restoreCartItem(item: CartItem, index = items.length) {
    if (items.some(i => i.id === item.id)) return;
    const next = [...items];
    next.splice(Math.max(0, Math.min(index, next.length)), 0, item);
    commit(next);
}

export function clearCart() {
    commit([]);
}

export function useCart() {
    const list = useSyncExternalStore(subscribe, () => items, () => items);
    const count = list.reduce((n, i) => n + i.quantity, 0);
    const subtotal = list.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const savings = list.reduce(
        (sum, i) => sum + Math.max(0, (i.referencePrice ?? i.price) - i.price) * i.quantity,
        0,
    );
    return { items: list, count, subtotal, savings };
}
