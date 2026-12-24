import { ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProductSkeleton } from "./ui/ProductSkeleton";
import SectionHeader from "./SectionHeader";
import { cn } from "../lib/utils";

interface CarruselType<T> {
    title?: string;
    subtitle?: string;
    eyebrow?: string;
    /* Acción extra en la cabecera (p. ej. "Ver todo") */
    action?: ReactNode;
    format: "compact" | "full";
    itemsList: T[];
    ElementToRender: React.ComponentType<{ item: T }>;
    isLoading?: boolean;
}

const sideArrow =
    "absolute top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-900 shadow-card-hover transition-[opacity,transform,background-color] duration-300 hover:bg-gray-50 active:scale-95 md:flex";

/*
 * Carrusel con scroll nativo del navegador:
 * - Ratón / trackpad: desplazamiento libre y continuo (sin imán, que con la rueda "devuelve"
 *   la fila a la tarjeta anterior en cada paso y se ve a tirones).
 * - Táctil: imán por tarjeta (scroll-snap), que el navegador aplica al soltar el dedo.
 * La barra de progreso y los difuminados se actualizan sin renderizar React en cada frame.
 */
export function Carrusel<T extends { id: string | number }>({
    title, subtitle, eyebrow, action, format, itemsList, ElementToRender, isLoading
}: CarruselType<T>) {
    const scrollerRef = useRef<HTMLUListElement>(null);
    const thumbRef = useRef<HTMLDivElement>(null);
    const [edges, setEdges] = useState({ prev: false, next: false, scrollable: false });

    const itemWidth = format === "compact"
        ? "w-[85%] sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-2rem)/3)]"
        : "w-[64%] sm:w-[calc((100%-1rem)*0.42)] md:w-[calc((100%-2rem)/3)] lg:w-[calc((100%-3rem)/4)] xl:w-[calc((100%-4rem)/5)]";

    const update = useCallback(() => {
        const el = scrollerRef.current;
        if (!el) return;
        const max = el.scrollWidth - el.clientWidth;
        const ratio = el.scrollWidth > 0 ? el.clientWidth / el.scrollWidth : 1;
        const progress = max > 0 ? el.scrollLeft / max : 0;
        // Barra de progreso: solo transform (lo hace el compositor, sin layout ni repintado)
        if (thumbRef.current) {
            thumbRef.current.style.width = `${ratio * 100}%`;
            thumbRef.current.style.transform = `translateX(${progress * (1 / ratio - 1) * 100}%)`;
        }
        const next = { prev: el.scrollLeft > 4, next: el.scrollLeft < max - 4, scrollable: max > 4 };
        // Solo se re-renderiza si cambia algo (al llegar a un extremo), no en cada frame
        setEdges(prev => (prev.prev === next.prev && prev.next === next.next && prev.scrollable === next.scrollable ? prev : next));
    }, []);

    useEffect(() => {
        const el = scrollerRef.current;
        if (!el) return;
        let frame = 0;
        const onScroll = () => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(update);
        };
        update();
        el.addEventListener("scroll", onScroll, { passive: true });
        const observer = new ResizeObserver(update);
        observer.observe(el);
        return () => {
            cancelAnimationFrame(frame);
            el.removeEventListener("scroll", onScroll);
            observer.disconnect();
        };
    }, [update, itemsList, isLoading]);

    // Si cambia la lista (p. ej. otra pestaña), la fila vuelve al principio
    const firstId = itemsList[0]?.id;
    useEffect(() => {
        scrollerRef.current?.scrollTo({ left: 0, behavior: "instant" });
    }, [firstId]);

    // Avanza las tarjetas que caben en pantalla y deja la fila alineada a una tarjeta
    const scrollByPage = (direction: 1 | -1) => {
        const el = scrollerRef.current;
        const first = el?.firstElementChild as HTMLElement | null;
        if (!el || !first) return;
        const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
        const step = first.offsetWidth + gap;
        const perPage = Math.max(1, Math.floor((el.clientWidth + gap) / step));
        const index = Math.round(el.scrollLeft / step) + direction * perPage;
        el.scrollTo({ left: Math.max(0, index * step), behavior: "smooth" });
    };

    // Difuminado de los bordes con el color de fondo de la página (indica que hay más)
    const fade = "pointer-events-none absolute inset-y-0 z-[5] w-10 transition-opacity duration-300 md:w-16";

    return (
        <div className="w-full">
            {title && <SectionHeader title={title} subtitle={subtitle} eyebrow={eyebrow} action={action} />}

            <div className="relative">
                <div aria-hidden="true" className={cn(fade, "-left-4 bg-gradient-to-r from-[#f8f9fc] sm:left-0", edges.prev ? "opacity-100" : "opacity-0")} />
                <div aria-hidden="true" className={cn(fade, "-right-4 bg-gradient-to-l from-[#f8f9fc] sm:right-0", edges.next ? "opacity-100" : "opacity-0")} />

                <button
                    type="button"
                    onClick={() => scrollByPage(-1)}
                    aria-label="Anterior"
                    tabIndex={edges.prev ? 0 : -1}
                    className={cn(sideArrow, "-left-5", edges.prev ? "opacity-100" : "pointer-events-none scale-90 opacity-0")}
                >
                    <ChevronLeft size={20} />
                </button>
                <button
                    type="button"
                    onClick={() => scrollByPage(1)}
                    aria-label="Siguiente"
                    tabIndex={edges.next ? 0 : -1}
                    className={cn(sideArrow, "-right-5", edges.next ? "opacity-100" : "pointer-events-none scale-90 opacity-0")}
                >
                    <ChevronRight size={20} />
                </button>

                {/*
                  * Móvil: la fila llega hasta los bordes de la pantalla (-mx-4 / px-4).
                  * py-2: deja sitio a la sombra de las tarjetas, que si no se recortaría.
                  */}
                <ul
                    ref={scrollerRef}
                    className="no-scrollbar -mx-4 flex scroll-px-4 gap-3 overflow-x-auto px-4 py-2 sm:mx-0 sm:scroll-px-0 sm:gap-4 sm:px-0 [@media(pointer:coarse)]:snap-x [@media(pointer:coarse)]:snap-mandatory"
                >
                    {isLoading
                        ? Array.from({ length: 5 }).map((_, index) => (
                            <li key={`sk-${index}`} className={`shrink-0 snap-start ${itemWidth}`}>
                                <ProductSkeleton />
                            </li>
                        ))
                        : itemsList.map((item) => (
                            <li key={item.id} className={`shrink-0 snap-start ${itemWidth}`}>
                                <ElementToRender item={item} />
                            </li>
                        ))}
                </ul>
            </div>

            {/* Progreso dentro de la fila */}
            <div
                aria-hidden="true"
                className={cn("mx-auto mt-3 h-1 w-24 overflow-hidden rounded-full bg-gray-200 transition-opacity duration-300 md:w-32", edges.scrollable ? "opacity-100" : "opacity-0")}
            >
                <div ref={thumbRef} className="h-full rounded-full bg-gray-900" />
            </div>
        </div>
    );
}
