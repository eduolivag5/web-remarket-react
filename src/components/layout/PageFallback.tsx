/*
 * Placeholder ligero mientras se descarga el código de una página.
 * Ocupa al menos una pantalla: si fuera más corto, el pie de página asomaría
 * a media pantalla y desaparecería de golpe al llegar el contenido.
 */
export default function PageFallback() {
    return (
        <div className="min-h-[100svh] space-y-6" aria-busy="true" aria-label="Cargando">
            <div className="h-10 w-2/3 max-w-md animate-pulse rounded-xl bg-gray-200/70" />
            <div className="h-4 w-1/2 max-w-sm animate-pulse rounded-lg bg-gray-200/70" />
            <div className="grid grid-cols-2 gap-4 pt-4 md:grid-cols-4">
                {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="aspect-[3/4] animate-pulse rounded-2xl bg-gray-200/60" />
                ))}
            </div>
        </div>
    );
}
