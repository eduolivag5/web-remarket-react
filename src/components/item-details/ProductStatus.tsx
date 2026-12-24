import { useMemo } from "react";
import { Check, Monitor, ShieldCheck, Smartphone, X } from "lucide-react";
import { Product, Status, StatusList } from "../../types";
import { formatPrice } from "../../lib/utils";
import { ChoiceCard, ConfigStep, PriceTag, SegmentMeter, choiceTitle } from "./ConfigStep";
import StatusVisual from "./StatusVisual";

interface ProductStatusProps {
    salesStatus: StatusList
    sortedItemPrices: Product["prices"]
    selectedStatus: string
    setSelectedStatus: (status: string) => void
}

/* Lo que cubre el estado (✓) y lo que solo tiene el mejor estado disponible (✗) */
function TagList({ icon: Icon, title, tags, missing }: { icon: typeof Monitor; title: string; tags: string[]; missing: string[] }) {
    return (
        <div className="space-y-2.5">
            <p className="flex items-center gap-2 text-sm font-semibold text-gray-900">
                <Icon size={16} className="text-gray-500" /> {title}
            </p>
            <ul className="space-y-1.5">
                {tags.map((tag) => (
                    <li key={tag} className="flex items-start gap-2 text-sm text-gray-600">
                        <Check size={15} className="mt-0.5 shrink-0 text-emerald-600" /> {tag}
                    </li>
                ))}
                {missing.map((tag) => (
                    <li key={tag} className="flex items-start gap-2 text-sm text-gray-400">
                        <X size={15} className="mt-0.5 shrink-0 text-red-500" />
                        <span><span className="sr-only">No incluye: </span>{tag}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
}

export default function ProductStatus({ salesStatus, sortedItemPrices, selectedStatus, setSelectedStatus }: ProductStatusProps) {
    // Estados ordenados de peor a mejor; el nivel se mide sobre la escala completa
    const scale = useMemo(() => [...salesStatus].sort((a, b) => a.order - b.order), [salesStatus]);
    const available = useMemo(
        () => scale.filter((s) => sortedItemPrices.some((p) => p.status === s.estado)),
        [scale, sortedItemPrices]
    );
    const byName = useMemo(() => new Map<string, Status>(scale.map((s) => [s.estado, s])), [scale]);
    const selected = byName.get(selectedStatus);
    const level = (estado: string) => scale.findIndex((s) => s.estado === estado) + 1;

    // Lo que no cubre el estado elegido: lo que sí trae el mejor estado disponible de este producto
    const best = available[available.length - 1];
    const missing = (key: "screenTags" | "caseTags") =>
        selected && best ? best[key].filter((tag) => !selected[key].includes(tag)) : [];

    const basePrice = Math.min(...sortedItemPrices.map((p) => p.price));
    const visual = <StatusVisual statuses={available} selected={selected} />;

    return (
        <ConfigStep
            id="product-status"
            step={1}
            title="Selecciona la condición"
            visual={visual}
            hideVisualOnMobile
            next={{ id: "battery-options", label: "Continuar con la batería" }}
        >
            <p className="text-sm text-gray-500">
                Todos funcionan como el primer día. La condición solo indica su <b className="font-semibold text-gray-900">aspecto exterior</b>: mira la foto para ver la diferencia.
            </p>

            <div role="radiogroup" aria-label="Condición" className="grid gap-2 sm:grid-cols-2">
                {sortedItemPrices.map((p) => {
                    const info = byName.get(p.status);
                    const isSelected = selectedStatus === p.status;
                    return (
                        <ChoiceCard
                            key={p.status}
                            selected={isSelected}
                            onSelect={() => setSelectedStatus(p.status)}
                            className="flex flex-col gap-2.5"
                        >
                            <span className="flex items-center justify-between gap-2">
                                <span className={choiceTitle}>{p.status}</span>
                                {/* El más barato muestra su precio; el resto, cuánto más cuesta */}
                                <PriceTag extra={p.price - basePrice} base={formatPrice(basePrice)} />
                            </span>
                            <SegmentMeter level={level(p.status)} total={scale.length} />
                            {/* Resumen en una línea: el estado de la carcasa es lo que más cambia */}
                            <span className="line-clamp-1 text-xs text-gray-500">{info?.caseTags[0] ?? "\u00a0"}</span>
                        </ChoiceCard>
                    );
                })}
            </div>

            {/* En móvil la foto va aquí, justo debajo de lo que se toca */}
            <div className="md:hidden">{visual}</div>

            {selected && (
                <div key={selected.estado} className="card space-y-4 p-5 duration-300 animate-in fade-in">
                    <p className="text-base font-semibold text-gray-900">
                        Así es un dispositivo en estado «{selected.estado}»
                    </p>
                    {selected.description && <p className="text-sm text-gray-500">{selected.description}</p>}
                    <div className="grid gap-5 sm:grid-cols-2">
                        <TagList icon={Monitor} title="Pantalla" tags={selected.screenTags} missing={missing("screenTags")} />
                        <TagList icon={Smartphone} title="Carcasa" tags={selected.caseTags} missing={missing("caseTags")} />
                    </div>
                    <p className="flex items-start gap-2 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-900">
                        <ShieldCheck size={15} className="mt-0.5 shrink-0" />
                        En cualquier condición: 100% funcional, revisado por expertos, 30 días de prueba y 24 meses de garantía.
                    </p>
                </div>
            )}
        </ConfigStep>
    );
}
