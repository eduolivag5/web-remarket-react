import { ReactNode } from "react";
import { Info } from "lucide-react";
import PageHeader from "../PageHeader";
import { cn } from "../../lib/utils";

export interface TocItem {
    id: string;
    label: string;
}

interface InfoPageProps {
    crumb: string;
    title: ReactNode;
    description?: ReactNode;
    /* Índice lateral (solo escritorio): enlaces a las secciones de la página */
    toc?: TocItem[];
    /* Bloque bajo la cabecera, antes del índice y el contenido (cifras clave, buscador…) */
    intro?: ReactNode;
    children: ReactNode;
}

/*
 * Plantilla de las páginas informativas (garantía, ayuda, privacidad, cookies):
 * cabecera libre, índice lateral fijo en escritorio y secciones de texto.
 */
export default function InfoPage({ crumb, title, description, toc, intro, children }: InfoPageProps) {
    return (
        <div className="space-y-10 md:space-y-12">
            <div className="space-y-8">
                <PageHeader crumbs={[{ label: "Inicio", to: "/" }, { label: crumb }]} title={title} description={description} />
                {intro}
            </div>

            <div className={cn("grid items-start gap-10", toc && "lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-16")}>
                {toc && (
                    <nav aria-label="En esta página" className="sticky top-36 hidden lg:block">
                        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-gray-400">En esta página</p>
                        <ul className="space-y-1 border-l border-gray-200">
                            {toc.map(({ id, label }) => (
                                <li key={id}>
                                    <a
                                        href={`#${id}`}
                                        className="-ml-px block border-l border-transparent py-1.5 pl-4 text-sm text-gray-500 transition-colors duration-300 hover:border-gray-900 hover:text-gray-900"
                                    >
                                        {label}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </nav>
                )}
                <div className="min-w-0 max-w-3xl space-y-12 md:space-y-14">{children}</div>
            </div>
        </div>
    );
}

/* Sección con título y texto con el estilo de lectura de la web */
export function InfoSection({ id, title, eyebrow, children }: { id: string; title: string; eyebrow?: string; children: ReactNode }) {
    return (
        <section id={id} className="space-y-4">
            <div className="space-y-1.5">
                {eyebrow && <p className="eyebrow">{eyebrow}</p>}
                <h2 className="heading-section">{title}</h2>
            </div>
            <div className="space-y-4 leading-relaxed text-gray-600 [&_b]:font-semibold [&_b]:text-gray-900 [&_a]:font-semibold [&_a]:text-gray-900 [&_a]:underline [&_a]:decoration-brand-strong [&_a]:decoration-2 [&_a]:underline-offset-2">
                {children}
            </div>
        </section>
    );
}

/* Aviso de proyecto de demostración, igual en todas las páginas informativas */
export function DemoNotice({ children }: { children?: ReactNode }) {
    return (
        <p className="flex items-start gap-3 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
            <Info size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>
                {children ?? "ReMarket es un proyecto de demostración sin actividad comercial: no se venden productos ni se tramitan pedidos reales."}
            </span>
        </p>
    );
}
