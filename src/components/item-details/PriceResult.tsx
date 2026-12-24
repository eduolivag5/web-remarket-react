import { useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { ArrowRight, Check, ShoppingBag } from "lucide-react"
import { BatteryOption, Product } from "../../types"
import { formatPrice } from "../../lib/utils"
import { addToCart, MAX_QUANTITY, useCart } from "../../lib/cart"
import { toast } from "../../lib/toast"

interface PriceResultProps {
    item: Product
    finalPrice: number
    selectedStatus: string
    selectedBattery: BatteryOption
    selectedStorage: number
    selectedColor: string
}

export default function PriceResult({ item, finalPrice, selectedStatus, selectedBattery, selectedColor, selectedStorage }: PriceResultProps) {
    // Sin .sort(): no se modifican los datos cacheados
    const highPrice = useMemo(() => Math.max(...item.prices.map(p => p.price)), [item.prices]);
    const savings = highPrice - finalPrice;
    const { count } = useCart();
    // "Añadido" solo vale para la configuración que se añadió; si se cambia algo, vuelve a "Añadir"
    const configKey = [selectedStatus, selectedBattery.title, selectedStorage, selectedColor, finalPrice].join("|");
    const [addedKey, setAddedKey] = useState<string>();
    const added = addedKey === configKey;

    const add = () => {
        const image = item.images[item.colors.indexOf(selectedColor)] ?? item.images[0];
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
                description: [item.nameShort, `${selectedStorage >= 1000 ? selectedStorage / 1000 + " TB" : selectedStorage + " GB"}`, selectedColor]
                    .join(" · ") + (quantity > 1 ? ` (${quantity} uds.)` : ""),
                image,
                action: { label: "Ver cesta", to: "/cart" },
            });
    };

    const summary = [
        { label: "Condición", value: selectedStatus },
        { label: "Batería", value: selectedBattery.title },
        { label: "Almacenamiento", value: selectedStorage >= 1000 ? `${selectedStorage / 1000} TB` : `${selectedStorage} GB` },
        { label: "Color", value: selectedColor },
    ];

    return (
        <section id="price-result" className="grid items-center gap-6 py-10 md:grid-cols-12 md:gap-12 md:py-14">
            <div className="md:col-span-5">
                <img
                    src={item.images[0]}
                    alt={item.nameShort}
                    loading="lazy"
                    decoding="async"
                    className="aspect-square w-full rounded-2xl bg-gray-50 object-contain p-8"
                />
            </div>

            <div className="space-y-5 md:col-span-7">
                <div className="space-y-1">
                    <p className="eyebrow">Tu configuración</p>
                    <h2 className="font-dm-serif text-4xl text-gray-900 md:text-5xl">¡Tachán!</h2>
                </div>

                <div className="card space-y-5 p-5 md:p-6">
                    <h3 className="text-lg font-semibold text-gray-900">{item.nameShort}</h3>

                    <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
                        {summary.map(({ label, value }) => (
                            <div key={label}>
                                <dt className="text-xs text-gray-500">{label}</dt>
                                <dd className="font-medium text-gray-900">{value}</dd>
                            </div>
                        ))}
                    </dl>

                    <div className="border-t border-gray-100 pt-5">
                        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                            <span className="text-3xl font-bold tabular-nums text-gray-900">{formatPrice(finalPrice)}</span>
                            {savings > 0 && (
                                <>
                                    <span className="text-sm tabular-nums text-gray-400 line-through">{formatPrice(highPrice)} nuevo</span>
                                    <span className="badge-brand">Ahorra {formatPrice(savings)}</span>
                                </>
                            )}
                        </div>
                        <p className="mt-1 text-xs text-gray-400">IVA incluido</p>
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
