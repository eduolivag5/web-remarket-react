import { memo } from "react";
import { Link } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { Truck, ShieldCheck } from "lucide-react";
import { Product } from "../types";
import { prefetchProductDetails } from "../api/queries";
import { formatPrice } from "../lib/utils";
import { colorHex, formatStorage, priceRange } from "../lib/product";
import FavoriteButton from "./FavoriteButton";

interface ItemProps {
    item: Product;
}

const MAX_SWATCHES = 5;

function ProductItem({ item }: ItemProps) {
    const queryClient = useQueryClient();

    if (!item.prices || item.prices.length === 0) return null;

    const { min, max, savings, discount } = priceRange(item);
    const extraColors = item.colors.length - MAX_SWATCHES;
    const storages = [...item.storages].sort((a, b) => a - b);

    // Precarga el detalle en cuanto el usuario muestra intención de abrirlo
    const prefetch = () => prefetchProductDetails(queryClient, item.id);

    return (
        // El corazón va fuera del enlace (un botón no puede ir dentro de un <a>) y se superpone a la foto
        <div className="relative h-full">
            <Link
                to={`/products/details/${item.id}`}
                onMouseEnter={prefetch}
                onFocus={prefetch}
                onTouchStart={prefetch}
                className="card-interactive group flex h-full flex-col overflow-hidden"
            >
                {/* Imagen con proporción fija: no hay saltos de diseño mientras carga */}
                <div className="relative aspect-[4/3.6] overflow-hidden bg-gradient-to-b from-gray-50 to-gray-100/70">
                    <img
                        src={item.images[0]}
                        alt={item.nameShort}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-contain p-5 mix-blend-multiply transition-transform duration-300 ease-out group-hover:scale-[1.04]"
                    />

                    {/* pr-10: deja sitio al corazón, que está fuera del enlace */}
                    <div className="absolute inset-x-2.5 top-2.5 flex flex-wrap items-start gap-1.5 pr-10">
                        {discount > 0 && <span className="badge-discount">-{discount}%</span>}
                        <span className="badge bg-white/95 text-gray-700 shadow-card">
                            {item.prices.length} {item.prices.length === 1 ? "estado" : "estados"}
                        </span>
                    </div>
                </div>

                {/*
                  * Todas las filas tienen alto fijo (aunque estén vacías): todas las tarjetas miden lo mismo
                  * y el esqueleto (ProductSkeleton) es idéntico, así no hay saltos al cargar ni al hacer scroll.
                  */}
                <div className="flex flex-1 flex-col gap-3 p-3.5 sm:p-4">
                    <div className="space-y-1.5">
                        <h3 className="line-clamp-2 h-10 text-sm font-semibold leading-5 text-gray-900">{item.nameShort}</h3>

                        {/* Capacidades disponibles */}
                        <p className="h-4 truncate text-xs leading-4 text-gray-500">
                            {storages.length > 0 ? storages.map(formatStorage).join(" · ") : "\u00A0"}
                        </p>
                    </div>

                    {/* Colores disponibles */}
                    <div className="flex h-3.5 items-center gap-1.5" aria-label={item.colors.length ? `Colores: ${item.colors.join(", ")}` : undefined}>
                        {item.colors.slice(0, MAX_SWATCHES).map((color) => (
                            <span
                                key={color}
                                title={color}
                                className="h-3.5 w-3.5 rounded-full ring-1 ring-inset ring-black/10"
                                style={{ backgroundColor: colorHex(color) }}
                            />
                        ))}
                        {extraColors > 0 && <span className="text-[11px] font-medium leading-none text-gray-500">+{extraColors}</span>}
                    </div>

                    <div className="mt-auto space-y-2 border-t border-gray-100 pt-3">
                        <div>
                            <div className="flex h-7 items-baseline gap-x-2 whitespace-nowrap">
                                <span className="text-[11px] text-gray-500">Desde</span>
                                <span className="text-lg font-bold leading-7 tabular-nums text-gray-900">{formatPrice(min)}</span>
                            </div>
                            <p className="h-4 truncate text-xs leading-4 tabular-nums text-gray-500">
                                {savings > 0 ? (
                                    <>
                                        <span className="line-through">{formatPrice(max)}</span>
                                        <span className="ml-1.5 font-semibold text-emerald-700">Ahorra {formatPrice(savings)}</span>
                                    </>
                                ) : "\u00A0"}
                            </p>
                        </div>
                        <div className="flex h-4 items-center gap-x-3 overflow-hidden whitespace-nowrap text-[11px] font-medium text-gray-500">
                            <span className="inline-flex items-center gap-1"><Truck size={12} /> Envío gratis</span>
                            <span className="inline-flex items-center gap-1"><ShieldCheck size={12} /> 24 meses</span>
                        </div>
                    </div>
                </div>
            </Link>
            <FavoriteButton product={item} className="absolute right-2.5 top-2.5" />
        </div>
    );
}

export default memo(ProductItem);
