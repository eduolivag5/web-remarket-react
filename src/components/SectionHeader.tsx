import { ReactNode } from "react";

interface SectionHeaderProps {
    title: string;
    subtitle?: string;
    eyebrow?: string;
    /* Elemento a la derecha: enlace "Ver todo", flechas del carrusel… */
    action?: ReactNode;
}

/* Cabecera de sección alineada a la izquierda, la misma en toda la web */
export default function SectionHeader({ title, subtitle, eyebrow, action }: SectionHeaderProps) {
    return (
        <div className="mb-6 flex items-end justify-between gap-4">
            <div className="space-y-1.5">
                {eyebrow && <p className="eyebrow">{eyebrow}</p>}
                <h2 className="heading-section">{title}</h2>
                {subtitle && <p className="text-sm text-gray-500 md:text-base">{subtitle}</p>}
            </div>
            {action && <div className="shrink-0">{action}</div>}
        </div>
    );
}
