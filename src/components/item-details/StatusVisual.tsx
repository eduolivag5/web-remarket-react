import { useRef, useState, PointerEvent } from "react";
import { ArrowLeftRight, X } from "lucide-react";
import { Status } from "../../types";

export type StatusView = "pantalla" | "carcasa";

const VIEWS: { id: StatusView; label: string }[] = [
    { id: "pantalla", label: "Pantalla" },
    { id: "carcasa", label: "Carcasa" },
];

// Sin tildes ni espacios (por si el estado llega con tilde): "Muy bueno" -> muy_bueno_pantalla.avif
export const statusImage = (estado: string, view: StatusView) =>
    `/status/${estado.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/ /g, "_")}_${view}.avif`;

interface StatusVisualProps {
    /* Estados disponibles para este producto, de peor a mejor */
    statuses: Status[];
    selected: Status | undefined;
}

/**
 * Foto real del estado elegido: fundido al cambiar de condición, vista pantalla/carcasa
 * y comparador deslizante con el mejor estado disponible.
 */
export default function StatusVisual({ statuses, selected, }: StatusVisualProps) {
    const [view, setView] = useState<StatusView>("pantalla");
    const [comparing, setComparing] = useState(false);
    const [split, setSplit] = useState(50);
    const frameRef = useRef<HTMLDivElement>(null);

    const best = statuses[statuses.length - 1];
    const canCompare = !!selected && !!best && best.estado !== selected.estado;
    const isComparing = comparing && canCompare;
    const tags = view === "pantalla" ? selected?.screenTags : selected?.caseTags;

    // Arrastre con puntero (ratón o dedo); touch-action: pan-y deja el scroll vertical al navegador
    const dragging = useRef(false);
    const moveTo = (clientX: number) => {
        const rect = frameRef.current?.getBoundingClientRect();
        if (!rect) return;
        setSplit(Math.min(95, Math.max(5, ((clientX - rect.left) / rect.width) * 100)));
    };
    const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
        if (!isComparing) return;
        dragging.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        moveTo(e.clientX);
    };
    const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
        if (dragging.current) moveTo(e.clientX);
    };
    const stopDrag = () => { dragging.current = false; };

    return (
        <div className="space-y-3">
            <div
                ref={frameRef}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={stopDrag}
                onPointerCancel={stopDrag}
                className={`relative aspect-square select-none overflow-hidden rounded-2xl bg-gray-200 ${isComparing ? "cursor-ew-resize touch-pan-y" : ""}`}
            >
                {/* Todas las fotos apiladas: el cambio de estado es un fundido, sin parpadeo de carga */}
                {statuses.map((s) => (
                    <img
                        key={`${s.estado}-${view}`}
                        src={statusImage(s.estado, view)}
                        alt={s.estado === selected?.estado ? `${view === "pantalla" ? "Pantalla" : "Carcasa"} en estado ${s.estado}` : ""}
                        aria-hidden={s.estado !== selected?.estado}
                        loading="lazy"
                        decoding="async"
                        draggable={false}
                        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ease-out ${
                            s.estado === selected?.estado ? "opacity-100" : "opacity-0"
                        }`}
                    />
                ))}

                {/* Comparador: el mejor estado a la derecha de la línea */}
                {isComparing && best && (
                    <>
                        <img
                            src={statusImage(best.estado, view)}
                            alt=""
                            draggable={false}
                            className="absolute inset-0 h-full w-full object-cover"
                            style={{ clipPath: `inset(0 0 0 ${split}%)` }}
                        />
                        <div className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_8px_rgba(0,0,0,0.35)]" style={{ left: `${split}%` }}>
                            <span className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-gray-900 shadow-card-hover">
                                <ArrowLeftRight size={18} />
                            </span>
                        </div>
                        <span className="pointer-events-none absolute bottom-4 left-4 rounded-full bg-gray-900/85 px-3 py-1 text-xs font-semibold text-white">
                            {selected?.estado}
                        </span>
                        <span className="pointer-events-none absolute bottom-4 right-4 rounded-full bg-brand px-3 py-1 text-xs font-semibold text-gray-900">
                            {best.estado}
                        </span>
                        {/* Control accesible con teclado para el mismo deslizador */}
                        <input
                            type="range"
                            min={5}
                            max={95}
                            value={Math.round(split)}
                            onChange={(e) => setSplit(Number(e.target.value))}
                            aria-label={`Comparar ${selected?.estado} con ${best.estado}`}
                            className="sr-only"
                        />
                    </>
                )}

                {/* Vista pantalla / carcasa */}
                <div role="tablist" aria-label="Vista" className="absolute left-3 top-3 flex rounded-full bg-white/90 p-1 shadow-sm ring-1 ring-black/5">
                    {VIEWS.map((v) => (
                        <button
                            key={v.id}
                            type="button"
                            role="tab"
                            aria-selected={view === v.id}
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={() => setView(v.id)}
                            className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors duration-300 ${
                                view === v.id ? "bg-gray-900 text-white" : "text-gray-600 hover:text-gray-900"
                            }`}
                        >
                            {v.label}
                        </button>
                    ))}
                </div>

                {!isComparing && tags && tags.length > 0 && (
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 via-black/25 to-transparent p-4 pt-16">
                        <p className="text-xs font-medium uppercase tracking-wide text-white/75">Estado {selected?.estado}</p>
                        {/* key: las etiquetas entran con un fundido al cambiar de estado o de vista */}
                        <div key={`${selected?.estado}-${view}`} className="mt-1.5 flex flex-wrap gap-1.5 duration-300 animate-in fade-in">
                            {tags.map((tag) => (
                                <span key={tag} className="badge bg-white/90 text-gray-800">{tag}</span>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {canCompare && best && (
                <button
                    type="button"
                    onClick={() => { setComparing(!isComparing); setSplit(50); }}
                    aria-pressed={isComparing}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-900 transition-colors duration-300 hover:border-gray-900"
                >
                    {isComparing ? <X size={16} /> : <ArrowLeftRight size={16} />}
                    {isComparing ? "Cerrar comparación" : `Comparar con ${best.estado}`}
                </button>
            )}
        </div>
    );
}
