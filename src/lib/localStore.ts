import { useSyncExternalStore } from "react";
import { z } from "zod";

/*
 * Pequeño store persistido en localStorage, leído con useSyncExternalStore.
 * Valida con zod al cargar (si los datos guardados no son válidos se usa el valor
 * inicial) y se sincroniza con otras pestañas mediante el evento "storage".
 */
export function createLocalStore<T>(key: string, schema: z.ZodType<T>, initial: T) {
    const load = (): T => {
        try {
            const raw = localStorage.getItem(key);
            if (!raw) return initial;
            const parsed = schema.safeParse(JSON.parse(raw));
            return parsed.success ? parsed.data : initial;
        } catch {
            return initial;
        }
    };

    let value: T = typeof window === "undefined" ? initial : load();
    const listeners = new Set<() => void>();

    const set = (next: T | ((prev: T) => T)) => {
        value = typeof next === "function" ? (next as (prev: T) => T)(value) : next;
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch {
            // Modo privado o almacenamiento lleno: se mantiene en memoria
        }
        listeners.forEach(l => l());
    };

    const reset = () => {
        value = initial;
        try {
            localStorage.removeItem(key);
        } catch {
            // nada que hacer
        }
        listeners.forEach(l => l());
    };

    const subscribe = (listener: () => void) => {
        listeners.add(listener);
        const onStorage = (e: StorageEvent) => {
            if (e.key === key) {
                value = load();
                listener();
            }
        };
        window.addEventListener("storage", onStorage);
        return () => {
            listeners.delete(listener);
            window.removeEventListener("storage", onStorage);
        };
    };

    const get = () => value;
    const useStore = () => useSyncExternalStore(subscribe, get, get);

    return { get, set, reset, useStore };
}
