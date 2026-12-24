import { RefObject, useEffect } from "react";

/**
 * Panel lateral sticky que siempre está en pantalla y nunca tiene scroll interno.
 * - Si cabe en la ventana: fijo bajo la cabecera (top = offset).
 * - Si es más alto: al bajar, acompaña a la página hasta que se ve su final y ahí se queda;
 *   al subir, acompaña hasta que se ve su principio. Así se llega a cualquier filtro
 *   con el propio scroll de la página.
 * El "top" se escribe directamente en el estilo (sin renders de React en cada scroll).
 */
export function useStickyFit(ref: RefObject<HTMLElement | null>, offset: number, bottomGap = 16) {
    useEffect(() => {
        const el = ref.current;
        if (!el) return;

        let top = offset;
        let lastY = window.scrollY;
        let frame = 0;

        const minTop = () => Math.min(offset, window.innerHeight - el.offsetHeight - bottomGap);
        const apply = () => { el.style.top = `${top}px`; };

        const onScroll = () => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => {
                const y = window.scrollY;
                // Se desplaza con la página (top baja al bajar, sube al subir) dentro de [minTop, offset]
                top = Math.max(minTop(), Math.min(offset, top - (y - lastY)));
                lastY = y;
                apply();
            });
        };
        const onResize = () => {
            top = Math.max(minTop(), Math.min(offset, top));
            apply();
        };

        apply();
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onResize);
        const observer = new ResizeObserver(onResize);
        observer.observe(el);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onResize);
            observer.disconnect();
        };
    }, [ref, offset, bottomGap]);
}
