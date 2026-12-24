interface SectionTitleProps {
    title?: string
    subtitle?: string
}

/* Titular centrado para cabeceras de página o secciones destacadas */
export default function SectionTitle({ title, subtitle }: SectionTitleProps) {
    return (
        <div className="mx-auto max-w-3xl space-y-3 text-center">
            <h2 className="heading-display text-balance">{title}</h2>
            {subtitle && <p className="mx-auto max-w-2xl text-base text-gray-500 md:text-lg">{subtitle}</p>}
        </div>
    )
}
