import { ReactNode } from "react";
import { ArrowDown } from "lucide-react";
import { formatPrice, goToStep } from "../../lib/utils";

interface ConfigStepProps {
    id: string;
    step: number;
    title: string;
    /* Imagen o galería de la columna izquierda */
    visual: ReactNode;
    children: ReactNode;
    /* En móvil el paso pinta su visual dentro de las opciones (junto a lo que se toca) */
    hideVisualOnMobile?: boolean;
    /* Botón "Continuar" hacia el siguiente paso (cuando elegir no desplaza automáticamente) */
    next?: { id: string; label: string };
}

/* Un paso del configurador: visual a la izquierda, opciones a la derecha */
export function ConfigStep({ id, step, title, visual, children, hideVisualOnMobile, next }: ConfigStepProps) {
    return (
        <section id={id} className="grid items-start gap-6 py-10 md:grid-cols-12 md:gap-12 md:py-14">
            {/* En escritorio el visual acompaña al hacer scroll por las opciones */}
            <div className={`md:sticky md:top-32 md:col-span-5 ${hideVisualOnMobile ? "hidden md:block" : ""}`}>{visual}</div>
            <div className="space-y-5 md:col-span-7">
                <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-900 text-sm font-bold text-white">
                        {step}
                    </span>
                    <h2 className="text-xl font-semibold tracking-tight text-gray-900">{title}</h2>
                </div>
                {children}
                {next && (
                    <button type="button" onClick={() => goToStep(next.id)} className="btn-primary w-full py-3 sm:w-auto sm:px-6">
                        {next.label} <ArrowDown size={16} />
                    </button>
                )}
            </div>
        </section>
    );
}

interface ChoiceCardProps {
    selected: boolean;
    onSelect: () => void;
    children: ReactNode;
    className?: string;
    ariaLabel?: string;
}

/* Tarjeta seleccionable de contenido libre (mismo estilo en todos los pasos) */
export function ChoiceCard({ selected, onSelect, children, className = "", ariaLabel }: ChoiceCardProps) {
    return (
        <button
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={ariaLabel}
            onClick={onSelect}
            className={`rounded-xl border p-4 text-left transition-[border-color,box-shadow,background-color] duration-300 ${
                selected
                    ? "border-gray-900 bg-brand-soft shadow-[0_0_0_1px_theme(colors.gray.900)]"
                    : "border-gray-200 bg-white hover:border-gray-400"
            } ${className}`}
        >
            {children}
        </button>
    );
}

/* Medidor de segmentos (nivel de 1 a total) */
export function SegmentMeter({ level, total }: { level: number; total: number }) {
    return (
        <span className="flex gap-1" aria-hidden="true">
            {Array.from({ length: total }, (_, i) => (
                <span key={i} className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${i < level ? "bg-gray-900" : "bg-gray-200"}`} />
            ))}
        </span>
    );
}

/*
 * Precio de una opción, igual en todos los pasos (arriba a la derecha de la tarjeta):
 * - opción base: precio o "Incluido" en verde
 * - opciones con suplemento: "+X €" en oscuro, para que la diferencia salte a la vista
 */
export function PriceTag({ extra, base }: { extra: number; base?: string }) {
    const isBase = !extra;
    return (
        <span
            className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-sm font-bold leading-none tabular-nums ${
                isBase ? "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20" : "bg-gray-900 text-white"
            }`}
        >
            {isBase ? base ?? "Incluido" : `+${formatPrice(extra)}`}
        </span>
    );
}

/* Título de opción: mismo tamaño en todos los pasos */
export const choiceTitle = "min-w-0 truncate text-base font-semibold leading-tight text-gray-900";
