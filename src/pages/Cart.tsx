import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { toast } from "../lib/toast";
import {
    ArrowRight, BatteryFull, CircleCheck, Lock, Minus, PiggyBank, Plus, RefreshCw, ShieldCheck, ShoppingBag, Trash2, Truck,
} from "lucide-react";
import PageHeader from "../components/PageHeader";
import ProductsList from "../components/ProductsList";
import { productsQuery } from "../api/queries";
import { CartItem, clearCart, MAX_QUANTITY, removeFromCart, restoreCartItem, setQuantity, useCart } from "../lib/cart";
import { colorHex, formatStorage } from "../lib/product";
import { addOrder } from "../lib/account";
import { formatPrice } from "../lib/utils";

const perks = [
    { icon: Truck, title: "Envío gratis", text: "Entrega en 48-72 h" },
    { icon: RefreshCw, title: "30 días de prueba", text: "Devolución gratuita" },
    { icon: ShieldCheck, title: "24 meses de garantía", text: "En todos los productos" },
];

interface ConfirmedOrder {
    number: string;
    total: number;
    count: number;
}

export default function Cart() {
    const { items, count, subtotal, savings } = useCart();
    const [order, setOrder] = useState<ConfirmedOrder | null>(null);

    // Sugerencias: novedades que no estén ya en la cesta
    const suggestions = useQuery(productsQuery({ limit: 12 }));
    const inCart = new Set(items.map(i => i.productId));
    const suggested = suggestions.data?.filter(p => !inCart.has(p.id));

    useEffect(() => {
        document.title = count > 0 ? `Cesta (${count}) | ReMarket` : "Cesta | ReMarket";
    }, [count]);

    const checkout = () => {
        const number = `RM-${Date.now().toString(36).toUpperCase().slice(-6)}`;
        // Se guarda en "Mi cuenta > Mis pedidos"
        addOrder({
            number,
            createdAt: Date.now(),
            total: subtotal,
            savings,
            lines: items.map(({ productId, name, image, status, storage, color, price, quantity }) =>
                ({ productId, name, image, status, storage, color, price, quantity })),
        });
        setOrder({ number, total: subtotal, count });
        clearCart();
        window.scrollTo({ top: 0 });
    };

    return (
        <div className="space-y-12 md:space-y-16">
            {order ? (
                <OrderConfirmed order={order} />
            ) : items.length === 0 ? (
                <EmptyCart />
            ) : (
                <div className="space-y-6">
                    <PageHeader
                        crumbs={[{ label: "Inicio", to: "/" }, { label: "Cesta" }]}
                        title="Tu cesta"
                        description={`${count} ${count === 1 ? "producto" : "productos"}`}
                    />

                    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
                        <ul className="card divide-y divide-gray-100">
                            {items.map(item => <CartLine key={item.id} item={item} />)}
                        </ul>

                        <OrderSummary count={count} subtotal={subtotal} savings={savings} onCheckout={checkout} />
                    </div>

                    {/* Barra fija en móvil, encima de la navegación inferior */}
                    <div className="fixed inset-x-0 bottom-16 z-40 border-t border-gray-200 bg-white px-4 py-3 md:hidden">
                        <div className="flex items-center gap-3">
                            <div className="min-w-0 flex-1">
                                <p className="text-xs text-gray-500">Total ({count})</p>
                                <p className="font-bold tabular-nums text-gray-900">{formatPrice(subtotal)}</p>
                            </div>
                            <button onClick={checkout} className="btn-brand px-5 py-2.5">
                                Finalizar compra
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {(suggestions.isPending || (suggested?.length ?? 0) > 0) && (
                <ProductsList
                    title={items.length > 0 ? "Completa tu compra" : "Quizá te interese"}
                    subtitle="Las últimas incorporaciones al catálogo."
                    items={suggested}
                    isLoading={suggestions.isPending}
                    action={<Link to="/catalog" className="link-arrow">Ver catálogo <ArrowRight size={16} /></Link>}
                />
            )}
        </div>
    );
}

function CartLine({ item }: { item: CartItem }) {
    const remove = () => {
        const index = removeFromCart(item.id);
        toast({
            title: "Producto eliminado",
            description: item.name,
            image: item.image,
            action: { label: "Deshacer", onClick: () => restoreCartItem(item, index) },
            duration: 6000,
        });
    };

    const specs = [item.status, formatStorage(item.storage)];

    return (
        <li className="flex gap-4 p-4 sm:gap-5 sm:p-5">
            <Link
                to={`/products/details/${item.productId}`}
                className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gray-50 sm:h-28 sm:w-28"
            >
                {item.image ? (
                    <img src={item.image} alt="" width={112} height={112} loading="lazy" decoding="async" className="h-full w-full object-contain p-2" />
                ) : (
                    <ShoppingBag size={28} className="text-gray-300" />
                )}
            </Link>

            <div className="flex min-w-0 flex-1 flex-col gap-3">
                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 space-y-1.5">
                        <Link to={`/products/details/${item.productId}`} className="block font-semibold text-gray-900 hover:underline">
                            {item.name}
                        </Link>
                        <ul className="flex flex-wrap items-center gap-1.5 text-xs text-gray-600">
                            {specs.map(s => <li key={s} className="badge-neutral">{s}</li>)}
                            <li className="badge-neutral">
                                <span className="h-2.5 w-2.5 rounded-full ring-1 ring-inset ring-black/10" style={{ backgroundColor: colorHex(item.color) }} />
                                {item.color}
                            </li>
                            <li className="badge-neutral">
                                <BatteryFull size={12} /> {item.battery}
                            </li>
                        </ul>
                    </div>
                    <div className="shrink-0 text-right">
                        <p className="font-bold tabular-nums text-gray-900">{formatPrice(item.price * item.quantity)}</p>
                        {item.quantity > 1 && (
                            <p className="text-xs tabular-nums text-gray-500">{formatPrice(item.price)} / ud.</p>
                        )}
                        {item.referencePrice && (
                            <p className="text-xs tabular-nums text-gray-400 line-through">{formatPrice(item.referencePrice * item.quantity)}</p>
                        )}
                    </div>
                </div>

                <div className="mt-auto flex items-center justify-between gap-3">
                    <QuantityStepper item={item} />
                    <button
                        type="button"
                        onClick={remove}
                        className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-gray-500 transition-colors duration-150 hover:bg-gray-100 hover:text-gray-900"
                    >
                        <Trash2 size={16} />
                        <span className="hidden sm:inline">Eliminar</span>
                        <span className="sr-only sm:hidden">Eliminar {item.name}</span>
                    </button>
                </div>
            </div>
        </li>
    );
}

function QuantityStepper({ item }: { item: CartItem }) {
    const button = "flex h-9 w-9 items-center justify-center text-gray-700 transition-colors duration-150 hover:bg-gray-100 disabled:pointer-events-none disabled:text-gray-300";
    return (
        <div className="inline-flex items-center overflow-hidden rounded-xl border border-gray-200 bg-white" role="group" aria-label={`Cantidad de ${item.name}`}>
            <button type="button" className={button} onClick={() => setQuantity(item.id, item.quantity - 1)} disabled={item.quantity <= 1} aria-label="Quitar una unidad">
                <Minus size={15} />
            </button>
            <span className="w-8 text-center text-sm font-semibold tabular-nums text-gray-900" aria-live="polite">{item.quantity}</span>
            <button type="button" className={button} onClick={() => setQuantity(item.id, item.quantity + 1)} disabled={item.quantity >= MAX_QUANTITY} aria-label="Añadir una unidad">
                <Plus size={15} />
            </button>
        </div>
    );
}

function OrderSummary({ count, subtotal, savings, onCheckout }: { count: number; subtotal: number; savings: number; onCheckout: () => void }) {
    return (
        <aside className="card space-y-5 p-5 md:p-6 lg:sticky lg:top-32" aria-label="Resumen del pedido">
            <h2 className="text-lg font-semibold text-gray-900">Resumen</h2>

            <dl className="space-y-3 text-sm">
                <div className="flex justify-between gap-4">
                    <dt className="text-gray-500">Productos ({count})</dt>
                    <dd className="tabular-nums text-gray-900">{formatPrice(subtotal)}</dd>
                </div>
                <div className="flex justify-between gap-4">
                    <dt className="text-gray-500">Envío</dt>
                    <dd className="font-semibold text-gray-900">Gratis</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 border-t border-gray-100 pt-4">
                    <dt className="font-semibold text-gray-900">Total</dt>
                    <dd className="text-2xl font-bold tabular-nums text-gray-900">{formatPrice(subtotal)}</dd>
                </div>
                <p className="-mt-2 text-right text-xs text-gray-400">IVA incluido</p>
            </dl>

            {savings > 0 && (
                <p className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-900">
                    <PiggyBank size={17} className="shrink-0 text-emerald-700" />
                    <span>Ahorras <span className="font-semibold tabular-nums">{formatPrice(savings)}</span> frente a comprarlo nuevo</span>
                </p>
            )}

            <button onClick={onCheckout} className="btn-brand w-full py-3.5 text-base">
                <Lock size={17} /> Finalizar compra
            </button>

            <ul className="space-y-3 border-t border-gray-100 pt-5">
                {perks.map(({ icon: Icon, title, text }) => (
                    <li key={title} className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-900">
                            <Icon size={17} />
                        </span>
                        <span className="text-sm">
                            <span className="block font-semibold text-gray-900">{title}</span>
                            <span className="text-gray-500">{text}</span>
                        </span>
                    </li>
                ))}
            </ul>
        </aside>
    );
}

function EmptyCart() {
    return (
        <section className="card flex flex-col items-center gap-6 px-6 py-14 text-center md:py-20">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand text-gray-900">
                <ShoppingBag size={28} />
            </span>
            <div className="max-w-md space-y-2">
                <h1 className="font-dm-serif text-3xl text-gray-900 md:text-4xl">Tu cesta está vacía</h1>
                <p className="text-sm text-gray-500 md:text-base">
                    Todavía no has añadido ningún dispositivo. Elige uno, configúralo a tu gusto y aparecerá aquí.
                </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
                <Link to="/catalog" className="btn-primary px-6 py-3.5">
                    Explorar catálogo <ArrowRight size={16} />
                </Link>
                <Link to="/catalog?maxPrice=300&sort=price_desc" className="btn-secondary px-6 py-3.5">
                    Chollos por menos de 300 €
                </Link>
            </div>
            <ul className="mt-2 grid w-full max-w-2xl gap-3 border-t border-gray-100 pt-8 text-left sm:grid-cols-3">
                {perks.map(({ icon: Icon, title, text }) => (
                    <li key={title} className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-900">
                            <Icon size={17} />
                        </span>
                        <span className="text-sm">
                            <span className="block font-semibold text-gray-900">{title}</span>
                            <span className="text-gray-500">{text}</span>
                        </span>
                    </li>
                ))}
            </ul>
        </section>
    );
}

function OrderConfirmed({ order }: { order: ConfirmedOrder }) {
    return (
        <section className="card flex flex-col items-center gap-6 px-6 py-14 text-center md:py-20" aria-live="polite">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand text-gray-900">
                <CircleCheck size={32} />
            </span>
            <div className="max-w-md space-y-2">
                <p className="text-sm font-semibold text-gray-500">Pedido {order.number}</p>
                <h1 className="font-dm-serif text-3xl text-gray-900 md:text-4xl">¡Gracias por tu pedido!</h1>
                <p className="text-sm text-gray-500 md:text-base">
                    {order.count} {order.count === 1 ? "producto" : "productos"} por {formatPrice(order.total)}.
                </p>
            </div>
            <p className="max-w-md rounded-xl bg-gray-100 px-4 py-3 text-xs text-gray-600">
                ReMarket es una tienda de demostración: no se ha realizado ningún cargo ni se enviará ningún producto.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
                <Link to="/profile#pedidos" className="btn-primary px-6 py-3.5">
                    Ver mis pedidos <ArrowRight size={16} />
                </Link>
                <Link to="/" className="btn-secondary px-6 py-3.5">Volver al inicio</Link>
            </div>
        </section>
    );
}
