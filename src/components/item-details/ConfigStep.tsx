import { ReactNode } from "react";

interface ConfigStepProps {
    id: string;
    step: number;
    title: string;
    /* Imagen o galería de la columna izquierda */
    visual: ReactNode;
    children: ReactNode;
}

/* Un paso del configurador: visual a la izquierda, opciones a la derecha */
export function ConfigStep({ id, step, title, visual, children }: ConfigStepProps) {
    return (
        <section id={id} className="grid items-start gap-6 py-10 md:grid-cols-12 md:gap-12 md:py-14">
            <div className="md:col-span-5">{visual}</div>
            <div className="space-y-5 md:col-span-7">
                <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-900 text-sm font-bold text-white">
                        {step}
                    </span>
                    <h2 className="text-xl font-semibold tracking-tight text-gray-900">{title}</h2>
                </div>
                {children}
            </div>
        </section>
    );
}

interface OptionCardProps {
    selected: boolean;
    onSelect: () => void;
    label: ReactNode;
    description?: ReactNode;
    /* Precio o extra a la derecha */
    aside?: ReactNode;
}

/* Opción seleccionable (comportamiento de radio, accesible con teclado) */
export function OptionCard({ selected, onSelect, label, description, aside }: OptionCardProps) {
    return (
        <button
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={onSelect}
            className={`flex w-full items-center gap-4 rounded-xl border px-4 py-3.5 text-left transition-[border-color,box-shadow] duration-150 ${
                selected
                    ? "border-gray-900 bg-brand-soft shadow-[0_0_0_1px_theme(colors.gray.900)]"
                    : "border-gray-200 bg-white hover:border-gray-400"
            }`}
        >
            <span
                aria-hidden="true"
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors duration-150 ${
                    selected ? "border-gray-900" : "border-gray-300"
                }`}
            >
                <span className={`h-2.5 w-2.5 rounded-full bg-gray-900 transition-transform duration-150 ${selected ? "scale-100" : "scale-0"}`} />
            </span>
            <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-gray-900">{label}</span>
                {description && <span className="block text-xs text-gray-500">{description}</span>}
            </span>
            {aside && <span className="shrink-0 text-sm font-medium tabular-nums text-gray-700">{aside}</span>}
        </button>
    );
}
