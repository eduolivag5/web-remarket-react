import { useCallback, useId, useLayoutEffect, useRef, useState } from "react";
import { cn } from "../../lib/utils";

interface ExpandableTextProps {
    children: string;
    /* Líneas visibles cuando está recogido */
    lines: number;
    /* Clases del texto (tamaño, interlineado, color…) */
    className?: string;
    /* Color del difuminado inferior: el fondo sobre el que está el texto */
    fadeClassName?: string;
}

/*
 * Texto con "Leer más" que se despliega con una animación suave de altura.
 * line-clamp no se puede animar (salta de golpe), así que se miden la altura recogida
 * (N líneas exactas) y la completa, y se anima "height" entre ambas.
 * Solo aparece el botón si quedan ocultas 2 líneas o más (se recalcula al cambiar el ancho).
 */
export default function ExpandableText({ children, lines, className, fadeClassName = "from-white" }: ExpandableTextProps) {
    const id = useId();
    const textRef = useRef<HTMLParagraphElement>(null);
    const [expanded, setExpanded] = useState(false);
    const [size, setSize] = useState<{ collapsed: number; full: number; line: number } | null>(null);

    const measure = useCallback(() => {
        const el = textRef.current;
        if (!el) return;
        const lineHeight = parseFloat(getComputedStyle(el).lineHeight);
        const collapsed = Math.round(lineHeight * lines);
        const full = el.scrollHeight;
        setSize(prev => (prev && prev.collapsed === collapsed && prev.full === full ? prev : { collapsed, full, line: lineHeight }));
    }, [lines]);

    useLayoutEffect(() => {
        measure();
        const el = textRef.current;
        if (!el) return;
        const observer = new ResizeObserver(measure);
        observer.observe(el);
        return () => observer.disconnect();
    }, [measure, children]);

    // Solo se recoge si queda oculta más de una línea (no tiene sentido "Leer más" para una sola)
    const overflowing = size !== null && size.full - size.collapsed > size.line + 2;
    const height = !size ? undefined : !overflowing ? size.full : expanded ? size.full : size.collapsed;

    return (
        <div>
            <div
                id={id}
                className="relative overflow-hidden transition-[height] [transition-duration:350ms] [transition-timing-function:cubic-bezier(0.22,1,0.36,1)]"
                // Hasta medir (primer render) se limita con max-height para no mostrar el texto entero un instante
                style={size ? { height } : { maxHeight: `${lines * 1.75}em` }}
            >
                <p ref={textRef} className={className}>{children}</p>
                {overflowing && (
                    <div
                        aria-hidden="true"
                        className={cn(
                            "pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t to-transparent transition-opacity duration-300",
                            fadeClassName,
                            expanded ? "opacity-0" : "opacity-100",
                        )}
                    />
                )}
            </div>
            {overflowing && (
                <button
                    type="button"
                    onClick={() => setExpanded(v => !v)}
                    aria-expanded={expanded}
                    aria-controls={id}
                    className="mt-2 text-sm font-semibold text-gray-900 underline decoration-brand-strong decoration-2 underline-offset-4 transition-colors duration-300 hover:decoration-gray-900"
                >
                    {expanded ? "Leer menos" : "Leer más"}
                </button>
            )}
        </div>
    );
}
