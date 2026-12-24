import { useQuery } from "@tanstack/react-query";
import { Box, Cable, FileText, Smartphone, Sparkles } from "lucide-react";
import { Product } from "../../types";
import { productsQuery, reviewsQuery } from "../../api/queries";
import { colorHex, formatStorage } from "../../lib/product";
import { formatPrice } from "../../lib/utils";
import ProductsList from "../ProductsList";
import SectionHeader from "../SectionHeader";
import ReviewsShowcase from "../reviews/ReviewsShowcase";

/* Ficha técnica + contenido de la caja, con datos reales del producto */
export function ProductSpecs({ item }: { item: Product }) {
    const storages = [...item.storages].sort((a, b) => a - b);
    const rows = [
        { label: "Estados disponibles", value: item.prices.map(p => p.status).join(", ") },
        { label: "Almacenamiento", value: storages.map(formatStorage).join(" · ") },
        { label: "Garantía", value: "24 meses" },
        { label: "Periodo de prueba", value: "30 días" },
    ];

    const box = [
        { icon: Smartphone, text: "Dispositivo revisado y limpio" },
        { icon: Cable, text: "Cable de carga compatible" },
        { icon: FileText, text: "Factura y certificado de garantía" },
        { icon: Box, text: "Embalaje reciclable" },
    ];

    return (
        <section className="grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
            <div className="card p-6 md:p-8">
                <SectionHeader title="Características" />
                <dl className="divide-y divide-gray-100 text-sm">
                    {rows.map((r) => (
                        <div key={r.label} className="grid grid-cols-[140px_minmax(0,1fr)] gap-4 py-3 sm:grid-cols-[180px_minmax(0,1fr)]">
                            <dt className="text-gray-500">{r.label}</dt>
                            <dd className="font-medium text-gray-900">{r.value}</dd>
                        </div>
                    ))}
                    <div className="grid grid-cols-[140px_minmax(0,1fr)] gap-4 py-3 sm:grid-cols-[180px_minmax(0,1fr)]">
                        <dt className="text-gray-500">Colores</dt>
                        <dd className="flex flex-wrap gap-x-4 gap-y-2">
                            {item.colors.map((c) => (
                                <span key={c} className="inline-flex items-center gap-1.5 font-medium text-gray-900">
                                    <span className="h-3.5 w-3.5 rounded-full ring-1 ring-inset ring-black/10" style={{ backgroundColor: colorHex(c) }} />
                                    {c}
                                </span>
                            ))}
                        </dd>
                    </div>
                </dl>
            </div>

            <div className="card p-6 md:p-8">
                <SectionHeader title="Qué incluye" />
                <ul className="space-y-3">
                    {box.map(({ icon: Icon, text }) => (
                        <li key={text} className="flex items-center gap-3 text-sm text-gray-700">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-50 text-gray-700">
                                <Icon size={18} />
                            </span>
                            {text}
                        </li>
                    ))}
                </ul>
                <p className="mt-5 flex items-start gap-2 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-900">
                    <Sparkles size={14} className="mt-0.5 shrink-0" />
                    Sin cargador de pared: probablemente ya tienes uno, y así evitamos residuos.
                </p>
            </div>
        </section>
    );
}

/* Reseñas de este producto (si las hay): mismo diseño que en la Home */
export function ProductReviews({ item }: { item: Product }) {
    // Sin esqueleto: si el producto no tiene reseñas la sección no aparece (sin saltos)
    const { data } = useQuery(reviewsQuery({ product: item.id, limit: 100 }));
    return (
        <ReviewsShowcase
            eyebrow="Opiniones"
            title={`Lo que opinan del ${item.nameShort}`}
            reviews={data}
            isLoading={false}
        />
    );
}

/* Otros productos de la misma categoría */
export function SimilarProducts({ item }: { item: Product }) {
    const { data, isPending } = useQuery({
        ...productsQuery({ category: item.category, sort: "newest", limit: 13 }),
        enabled: item.category !== undefined,
    });
    const list = data?.filter(p => p.id !== item.id).slice(0, 12);
    if (item.category === undefined || (!isPending && (!list || list.length === 0))) return null;

    return (
        <ProductsList
            title="También te puede interesar"
            subtitle="Más dispositivos de la misma categoría, revisados por expertos."
            items={list}
            isLoading={isPending}
        />
    );
}

/* Barra fija inferior en móvil: precio + acceso al configurador */
export function MobileBuyBar({ item }: { item: Product }) {
    const min = Math.min(...item.prices.map(p => p.price));
    return (
        <div className="fixed inset-x-0 bottom-16 z-40 border-t border-gray-200 bg-white px-4 py-3 md:hidden">
            <div className="flex items-center gap-3">
                <div className="min-w-0 flex-1">
                    <p className="truncate text-xs text-gray-500">{item.nameShort}</p>
                    <p className="font-bold tabular-nums text-gray-900">Desde {formatPrice(min)}</p>
                </div>
                <button
                    onClick={() => document.getElementById("buy")?.scrollIntoView({ behavior: "smooth" })}
                    className="btn-brand px-5 py-2.5"
                >
                    Configurar
                </button>
            </div>
        </div>
    );
}
