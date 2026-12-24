import { useSyncExternalStore } from "react";

/*
 * Avisos propios (sustituyen al Toast de HeroUI) con el diseño de la web.
 * toast({...}) se puede llamar desde cualquier sitio; <Toaster /> los pinta.
 */

export interface ToastAction {
    label: string;
    /* Ruta interna: se renderiza como enlace */
    to?: string;
    onClick?: () => void;
}

export interface ToastOptions {
    title: string;
    description?: string;
    /* Miniatura (p. ej. el producto añadido a la cesta) */
    image?: string;
    tone?: "success" | "info" | "warning";
    action?: ToastAction;
    /* Milisegundos visibles; por defecto 4,5 s */
    duration?: number;
}

export interface ToastItem extends ToastOptions {
    id: number;
}

const MAX_VISIBLE = 3;
let toasts: ToastItem[] = [];
let nextId = 1;
const listeners = new Set<() => void>();

const emit = () => listeners.forEach(l => l());

export function toast(options: ToastOptions) {
    const item = { ...options, id: nextId++ };
    toasts = [...toasts, item].slice(-MAX_VISIBLE);
    emit();
    return item.id;
}

export function dismissToast(id: number) {
    toasts = toasts.filter(t => t.id !== id);
    emit();
}

function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

export function useToasts() {
    return useSyncExternalStore(subscribe, () => toasts, () => toasts);
}
