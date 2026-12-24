import { ReactNode, useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { ArrowRight, BatteryFull, BatteryMedium, Check, HardDrive, ShieldCheck, ShoppingBag, Sparkles, Truck } from "lucide-react"
import { BatteryOption, Product, StatusList } from "../../types"
import { formatPrice, goToStep } from "../../lib/utils"
import { colorHex, formatStorage } from "../../lib/product"
import { addToCart, MAX_QUANTITY, useCart } from "../../lib/cart"
import { toast } from "../../lib/toast"
import { SegmentMeter } from "./ConfigStep"
import { batteryInfo, storageEstimates, usageHint } from "./configOptions"

interface PriceResultProps {
    item: Product
    finalPrice: number
    selectedStatus: string
    selectedBattery: BatteryOption
    selectedStorage: number
    selectedColor: string
    salesStatus: StatusList | undefined
    sortedItemPrices: Product["prices"]
    batteryPrices: Record<string, number>
    storagePrices: Record<number, number>
    colorPrices: Record<string, number>
}

interface SummaryLineProps {
    step: number
    stepId: string
    label: string
    icon: ReactNode
    value: string
    details: ReactNode
    /* Importe de la línea: precio del estado o suplemento */
    amount: ReactNode
}

/* Una línea del desglose: qué se eligió en el paso, sus detalles, lo que suma y acceso para cambiarlo */
function SummaryLine({ step, stepId, label, icon, value, details, amount }: SummaryLineProps) {
    return (
        <li className="flex items-start gap-3 py-4 first:pt-0">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-700">{icon}</span>
            <div className="min-w-0 flex-1 space-y-1">
                <p className="text-xs font-medium text-gray-500">{step}. {label}</p>
                <p className="text-base font-semibold leading-tight text-gray-900">{value}</p>
                <div className="text-xs text-gray-500">{details}</div>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1.5">
                <span className="text-sm font-semibold tabular-nums">{amount}</span>
                <button
                    type="button"
                    onClick={() => goToStep(stepId)}
                    className="text-xs font-medium text-gray-500 underline decoration-gray-300 underline-offset-2 transition-colors hover:text-gray-900 hover:decoration-gray-900"
                >
                    Cambiar<span className="sr-only"> {label.toLowerCase()}</span>
                </button>
            </div>
        </li>
    )
}

const extraAmount = (extra: number | undefined) =>
    !extra
        ? <span className="text-emerald-700">Incluido</span>
        : <span className="text-gray-900">+{formatPrice(extra)}</span>

export default function PriceResult({
    item, finalPrice, selectedStatus, selectedBattery, selectedColor, selectedStorage,
    salesStatus, sortedItemPrices, batteryPrices, storagePrices, colorPrices,
}: PriceResultProps) {
    // Sin .sort(): no se modifican los datos cacheados
    const highPrice = useMemo(() => Math.max(...item.prices.map(p => p.price)), [item.prices]);
    const savings = highPrice - finalPrice;
    const { count } = useCart();
    // "Añadido" solo vale para la configuración que se añadió; si se cambia algo, vuelve a "Añadir"
    const configKey = [selectedStatus, selectedBattery.title, selectedStorage, selectedColor, finalPrice].join("|");
    const [addedKey, setAddedKey] = useState<string>();
    const added = addedKey === configKey;

    const image = item.images[item.colors.indexOf(selectedColor)] ?? item.images[0];

    // Datos para el desglose
    const scale = useMemo(() => [...(salesStatus ?? [])].sort((a, b) => a.order - b.order), [salesStatus]);
    const statusInfo = scale.find(s => s.estado === selectedStatus);
    const statusLevel = scale.findIndex(s => s.estado === selectedStatus) + 1;
    const statusPrice = sortedItemPrices.find(p => p.status === selectedStatus)?.price ?? 0;
    const battery = batteryInfo(selectedBattery.title);
    const storageSize = formatStorage(selectedStorage);
    const estimate = storageEstimates(selectedStorage);
    const hex = colorHex(selectedColor);

    const add = () => {
        const { quantity, limitReached } = addToCart({
            productId: item.id,
            name: item.nameShort,
            // La imagen del color elegido si existe (las imágenes siguen el orden de los colores)
            image,
            status: selectedStatus,
            battery: selectedBattery.title,
            storage: selectedStorage,
            color: selectedColor,
            price: finalPrice,
            referencePrice: highPrice > finalPrice ? highPrice : undefined,
        });
        setAddedKey(configKey);
        toast(limitReached
            ? { tone: "warning", title: "Límite alcanzado", description: `Máximo ${MAX_QUANTITY} unidades por configuración.` }
            : {
                tone: "success",
                title: "Añadido a la cesta",
                description: [item.nameShort, storageSize, selectedColor].join(" · ") + (quantity > 1 ? ` (${quantity} uds.)` : ""),
                image,
                action: { label: "Ver cesta", to: "/cart" },
            });
    };

    return (
        <section id="price-result" className="grid items-start gap-6 py-10 md:grid-cols-12 md:gap-12 md:py-14">
            <div className="space-y-3 md:sticky md:top-32 md:col-span-5">
                {/* Foto del color elegido */}
                <img
                    key={image}
                    src={image}
                    alt={`${item.nameShort} en ${selectedColor}`}
                    loading="lazy"
                    decoding="async"
                    className="aspect-square w-full rounded-2xl bg-white object-contain p-8 ring-1 ring-inset ring-gray-200/60"
                />
                {/* Resumen corto bajo la foto */}
                <div className="flex flex-wrap justify-center gap-1.5">
                    {[selectedStatus, storageSize, selectedColor].map((chip) => (
                        <span key={chip} className="badge-neutral">{chip}</span>
                    ))}
                </div>
            </div>

            <div className="space-y-5 md:col-span-7">
                <div className="space-y-1">
                    <p className="eyebrow">Tu configuración</p>
                    <h2 className="font-dm-serif text-4xl text-gray-900 md:text-5xl">¡Tachán!</h2>
                </div>

                <div className="card space-y-5 p-5 md:p-6">
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900">{item.nameShort}</h3>
                        <p className="text-sm text-gray-500">Reacondicionado · revisado por expertos</p>
                    </div>

                    <ul className="divide-y divide-gray-100">
                        <SummaryLine
                            step={1}
                            stepId="product-status"
                            label="Condición"
                            icon={<Sparkles size={20} />}
                            value={selectedStatus}
                            details={
                                <div className="space-y-1.5">
                                    {statusInfo && (
                                        <p>Pantalla: {statusInfo.screenTags[0]} · Carcasa: {statusInfo.caseTags[0]}</p>
                                    )}
                                    {statusLevel > 0 && (
                                        <div className="w-28"><SegmentMeter level={statusLevel} total={scale.length} /></div>
                                    )}
                                </div>
                            }
                            amount={<span className="text-gray-900">{formatPrice(statusPrice)}</span>}
                        />
                        <SummaryLine
                            step={2}
                            stepId="battery-options"
                            label="Batería"
                            icon={battery.isNew ? <BatteryFull size={20} /> : <BatteryMedium size={20} />}
                            value={selectedBattery.title}
                            details={<p>Capacidad {battery.capacityLabel} · {battery.isNew ? "a estrenar" : "revisada y certificada"}</p>}
                            amount={extraAmount(batteryPrices[selectedBattery.title])}
                        />
                        <SummaryLine
                            step={3}
                            stepId="storage-options"
                            label="Almacenamiento"
                            icon={<HardDrive size={20} />}
                            value={storageSize}
                            details={<p>{usageHint(selectedStorage)} · aprox. {estimate.photos} fotos o {estimate.videoHours} h de vídeo 4K</p>}
                            amount={extraAmount(storagePrices[selectedStorage])}
                        />
                        <SummaryLine
                            step={4}
                            stepId="colors-options"
                            label="Color"
                            icon={<span className="h-6 w-6 rounded-full ring-1 ring-inset ring-black/10" style={{ backgroundColor: hex }} />}
                            value={selectedColor}
                            details={<p>Mismo estado y garantía en todos los colores</p>}
                            amount={extraAmount(colorPrices[selectedColor])}
                        />
                    </ul>

                    <div className="border-t border-gray-200 pt-5">
                        <div className="flex flex-wrap items-end justify-between gap-3">
                            <div>
                                <p className="text-sm font-medium text-gray-500">Total</p>
                                <span className="text-3xl font-bold tabular-nums text-gray-900">{formatPrice(finalPrice)}</span>
                            </div>
                            {savings > 0 && (
                                <div className="flex flex-col items-end gap-1">
                                    <span className="badge-discount">Ahorra {formatPrice(savings)}</span>
                                    <span className="text-sm tabular-nums text-gray-400 line-through">{formatPrice(highPrice)} nuevo</span>
                                </div>
                            )}
                        </div>
                        <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
                            <span>IVA incluido</span>
                            <span className="inline-flex items-center gap-1"><Truck size={13} /> Envío gratis</span>
                            <span className="inline-flex items-center gap-1"><ShieldCheck size={13} /> 24 meses de garantía</span>
                        </p>
                    </div>

                    <div className="space-y-2">
                        <button className="btn-brand w-full py-3.5 text-base" onClick={add}>
                            {added ? <Check size={18} /> : <ShoppingBag size={18} />}
                            {added ? "Añadir otra unidad" : "Añadir a la cesta"}
                        </button>
                        {added && count > 0 && (
                            <Link to="/cart" className="btn-primary w-full py-3.5 text-base">
                                Ver la cesta ({count}) <ArrowRight size={18} />
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </section>
    )
}
