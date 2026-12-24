import { useEffect } from "react";

/**
 * Título de la pestaña, corto y siempre con el mismo formato: "Apple | ReMarket".
 * Sin título (o mientras carga) queda solo "ReMarket".
 */
export function usePageTitle(title?: string) {
    useEffect(() => {
        document.title = title ? `${title} | ReMarket` : "ReMarket";
    }, [title]);
}
