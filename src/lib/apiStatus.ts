import { useSyncExternalStore } from "react";

/*
 * ¿Responde la API? Lo actualiza la caché de React Query (main.tsx):
 * se marca como caída cuando una consulta falla por conexión o error del servidor,
 * y vuelve a estar disponible en cuanto cualquier consulta funciona.
 */

let down = false;
const listeners = new Set<() => void>();

function set(next: boolean) {
    if (next === down) return;
    down = next;
    listeners.forEach(l => l());
}

export const markApiDown = () => set(true);
export const markApiUp = () => set(false);

function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

export function useApiDown() {
    return useSyncExternalStore(subscribe, () => down, () => false);
}
