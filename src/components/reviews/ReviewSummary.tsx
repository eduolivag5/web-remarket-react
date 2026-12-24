import { ShieldCheck } from "lucide-react";
import { Review } from "../../types";
import { Stars } from "./ReviewCard";
import { summarize } from "./reviewUtils";

/* Nota media + distribución por estrellas, calculadas a partir de las reseñas reales */
export default function ReviewSummary({ reviews, className = "" }: { reviews: Review[]; className?: string }) {
    const { total, average, distribution } = summarize(reviews);

    return (
        <aside className={`card flex flex-col gap-6 p-6 md:p-7 ${className}`}>
            <div>
                <p className="eyebrow mb-3">Valoración de clientes</p>
                <div className="flex items-end gap-3">
                    <span className="font-dm-serif text-6xl leading-none tabular-nums text-gray-900">
                        {average.toFixed(1).replace(".", ",")}
                    </span>
                    <span className="pb-1.5 text-sm text-gray-400">/ 5</span>
                </div>
                <div className="mt-3 flex items-center gap-2">
                    <Stars value={average} size={18} />
                </div>
                <p className="mt-2 text-sm text-gray-500">
                    Basada en {total} {total === 1 ? "opinión verificada" : "opiniones verificadas"}
                </p>
            </div>

            <ul className="space-y-2" aria-label="Distribución de valoraciones">
                {distribution.map(({ star, count, pct }) => (
                    <li key={star} className="flex items-center gap-3 text-xs">
                        <span className="w-6 shrink-0 font-semibold tabular-nums text-gray-700">{star}★</span>
                        <span className="h-2 flex-1 overflow-hidden rounded-full bg-gray-100">
                            <span className="block h-full rounded-full bg-gray-900" style={{ width: `${pct}%` }} />
                        </span>
                        <span className="w-4 shrink-0 text-right tabular-nums text-gray-400">{count}</span>
                    </li>
                ))}
            </ul>

            <p className="mt-auto flex items-start gap-2 rounded-xl bg-emerald-50 p-3 text-xs leading-relaxed text-emerald-900">
                <ShieldCheck size={15} className="mt-px shrink-0" />
                Solo pueden opinar clientes que han comprado el producto.
            </p>
        </aside>
    );
}
