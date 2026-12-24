/*
 * Recarga tras un despliegue nuevo.
 * Las páginas se cargan bajo demanda (lazy): si se publica una versión nueva mientras alguien tiene
 * la web abierta, los archivos JS antiguos dejan de existir y la página no puede cargarse.
 * Se recarga una sola vez (con una marca temporal en sessionStorage) para no entrar en bucle
 * si el problema es otro, como estar sin conexión.
 */

const KEY = "remarket:chunk-reload";
const WINDOW_MS = 30_000;

/* ¿Es un error de carga de un archivo JS de la propia web? (los mensajes cambian según el navegador) */
export function isChunkLoadError(error: unknown) {
    const message = error instanceof Error ? `${error.name} ${error.message}` : String(error);
    return /dynamically imported module|Importing a module script failed|error loading dynamically imported module|ChunkLoadError|Unable to preload CSS/i.test(message);
}

/* Recarga la página si no se ha hecho ya hace poco. Devuelve true si va a recargar. */
export function reloadOnceForNewVersion() {
    try {
        const last = Number(sessionStorage.getItem(KEY) ?? 0);
        if (Date.now() - last < WINDOW_MS) return false;
        sessionStorage.setItem(KEY, String(Date.now()));
    } catch {
        return false;
    }
    window.location.reload();
    return true;
}
