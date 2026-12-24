/**
 * Imágenes servidas desde el CDN de Contentful (images.ctfassets.net).
 * La Images API convierte a WebP y redimensiona en el servidor:
 * un PNG de 650 KB pasa a ~65 KB sin pérdida visible.
 */
const CTF_SPACE = "https://images.ctfassets.net/mmeshd7gafk1";

export function ctfImage(path: string, { width, quality = 80 }: { width?: number; quality?: number } = {}) {
    const params = new URLSearchParams({ fm: "webp", q: String(quality) });
    if (width) params.set("w", String(width));
    return `${CTF_SPACE}/${path}?${params}`;
}
