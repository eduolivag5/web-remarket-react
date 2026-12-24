import { useEffect } from "react";

const DEFAULT_DESCRIPTION =
    "Móviles, tablets y portátiles reacondicionados con 24 meses de garantía, envío gratis y 30 días de prueba.";

/* Actualiza el content de una etiqueta <meta> ya presente en index.html */
function setMeta(selector: string, content: string) {
    document.head.querySelector<HTMLMetaElement>(selector)?.setAttribute("content", content);
}

/**
 * Título de la pestaña, corto y siempre con el mismo formato: "Apple | ReMarket".
 * Sin título (o mientras carga) queda solo "ReMarket".
 * La descripción opcional actualiza la meta description (la usa Google, que sí ejecuta JavaScript);
 * las vistas previas de WhatsApp o LinkedIn leen solo las etiquetas fijas de index.html.
 */
export function usePageTitle(title?: string, description?: string) {
    useEffect(() => {
        const fullTitle = title ? `${title} | ReMarket` : "ReMarket";
        const text = description ?? DEFAULT_DESCRIPTION;
        document.title = fullTitle;
        setMeta('meta[name="description"]', text);
        setMeta('meta[property="og:title"]', title ? fullTitle : "ReMarket · Tecnología reacondicionada con garantía");
        setMeta('meta[property="og:description"]', text);
    }, [title, description]);
}
