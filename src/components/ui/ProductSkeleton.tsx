/*
 * Copia exacta de la estructura y las alturas de ProductItem (filas de alto fijo):
 * al llegar los datos la tarjeta no cambia de tamaño y nada se mueve.
 */
export function ProductSkeleton() {
    const bar = "animate-pulse rounded bg-gray-100";
    return (
        <div className="card flex h-full flex-col overflow-hidden" aria-hidden="true">
            <div className="aspect-[4/3.6] animate-pulse bg-gray-100" />
            <div className="flex flex-1 flex-col gap-3 p-3.5 sm:p-4">
                <div className="space-y-1.5">
                    {/* Título: 2 líneas (h-10) */}
                    <div className="flex h-10 flex-col justify-center gap-2">
                        <div className={`h-3.5 w-11/12 ${bar}`} />
                        <div className={`h-3.5 w-2/3 ${bar}`} />
                    </div>
                    {/* Capacidades (h-4) */}
                    <div className="flex h-4 items-center"><div className={`h-3 w-1/2 ${bar}`} /></div>
                </div>
                {/* Colores (h-3.5) */}
                <div className="flex h-3.5 gap-1.5">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} className="h-3.5 w-3.5 animate-pulse rounded-full bg-gray-100" />
                    ))}
                </div>
                <div className="mt-auto space-y-2 border-t border-gray-100 pt-3">
                    <div>
                        {/* Precio (h-7) y ahorro (h-4) */}
                        <div className="flex h-7 items-center"><div className={`h-5 w-28 ${bar}`} /></div>
                        <div className="flex h-4 items-center"><div className={`h-3 w-32 ${bar}`} /></div>
                    </div>
                    {/* Envío y garantía (h-4) */}
                    <div className="flex h-4 items-center"><div className={`h-3 w-36 ${bar}`} /></div>
                </div>
            </div>
        </div>
    );
}
