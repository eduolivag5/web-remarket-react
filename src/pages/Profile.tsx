import { FormEvent, ReactNode, useState } from "react";
import { Link } from "react-router-dom";
import {
    ArrowRight, BadgeEuro, ChevronDown, ChevronRight, FileText, Heart, HelpCircle, Leaf, Lock, Mail, Package, PiggyBank,
    Recycle, Scale, ShieldCheck, ShoppingBag, Trash2, User, X,
} from "lucide-react";
import PageHeader from "../components/PageHeader";
import {
    addFavorite, clearAccountData, clearRecentlyViewed, FavoriteProduct, Order, ProfileData, removeFavorite, saveProfile,
    removeValuation, useFavorites, useOrders, useProfile, useRecentlyViewed, useValuations, Valuation,
} from "../lib/account";
import { useCart } from "../lib/cart";
import { formatStorage } from "../lib/product";
import { toast } from "../lib/toast";
import { cn, formatPrice } from "../lib/utils";
import { usePageTitle } from "../lib/usePageTitle";

const dateFormat = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "long", year: "numeric" });

const helpLinks = [
    { icon: ShieldCheck, label: "Garantía y devoluciones", text: "24 meses de garantía y 30 días de prueba", to: "/garantia" },
    { icon: HelpCircle, label: "Centro de ayuda", text: "Envíos, estados, batería…", to: "/ayuda" },
    { icon: Mail, label: "Contacto", text: "Te respondemos en 24 h", to: "/ayuda#contacto" },
    { icon: BadgeEuro, label: "Vende tu móvil", text: "Tasación al momento", to: "/vender" },
    { icon: Leaf, label: "Sostenibilidad", text: "Por qué reacondicionado", to: "/end-fast-tech" },
    { icon: FileText, label: "Términos de uso", text: "Condiciones de la plataforma", to: "/terms-of-use" },
    { icon: Scale, label: "Aviso legal", text: "Información legal", to: "/legal-mentions" },
    { icon: Lock, label: "Privacidad y cookies", text: "Qué guardamos y cómo borrarlo", to: "/privacidad" },
];

function initials(name: string) {
    return name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]?.toUpperCase()).join("");
}

export default function Profile() {
    const profile = useProfile();
    const orders = useOrders();

    usePageTitle("Mi cuenta");

    const devices = orders.reduce((n, o) => n + o.lines.reduce((m, l) => m + l.quantity, 0), 0);
    const saved = orders.reduce((n, o) => n + o.savings, 0);
    const firstName = profile.name.split(/\s+/)[0];

    const stats = [
        { icon: Package, value: String(orders.length), label: orders.length === 1 ? "pedido" : "pedidos" },
        { icon: Recycle, value: String(devices), label: devices === 1 ? "dispositivo con segunda vida" : "dispositivos con segunda vida" },
        { icon: PiggyBank, value: formatPrice(saved), label: "ahorrado frente a nuevo" },
    ];

    return (
        <div className="space-y-6 md:space-y-8">
            <PageHeader crumbs={[{ label: "Inicio", to: "/" }, { label: "Mi cuenta" }]} />

            {/* Cabecera */}
            <section className="card relative overflow-hidden p-6 md:p-8">
                <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-40 h-96 w-96 bg-[radial-gradient(closest-side,theme(colors.brand.DEFAULT/60%),transparent)]" />
                <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:items-center">
                    <div className="flex items-center gap-4 md:gap-5">
                        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gray-900 text-xl font-bold text-white md:h-20 md:w-20 md:text-2xl">
                            {profile.name ? initials(profile.name) : <User size={30} />}
                        </span>
                        <div className="min-w-0 space-y-1">
                            <h1 className="font-dm-serif text-3xl leading-tight text-gray-900 md:text-4xl">
                                {firstName ? <>Hola, <span className="highlight">{firstName}</span></> : "Mi cuenta"}
                            </h1>
                            <p className="truncate text-sm text-gray-500">
                                {profile.email || "Completa tus datos para agilizar tus próximas compras."}
                            </p>
                        </div>
                    </div>

                    <dl className="grid grid-cols-3 gap-2 sm:gap-3">
                        {stats.map(({ icon: Icon, value, label }) => (
                            <div key={label} className="rounded-2xl bg-gray-50 p-3 ring-1 ring-inset ring-gray-200/70 sm:p-4">
                                <Icon size={18} className="mb-2 text-gray-400" aria-hidden="true" />
                                <dt className="sr-only">{label}</dt>
                                <dd>
                                    <span className="block text-lg font-bold tabular-nums text-gray-900 sm:text-2xl">{value}</span>
                                    <span className="block text-[11px] leading-tight text-gray-500 sm:text-xs">{label}</span>
                                </dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </section>

            <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
                <div className="min-w-0 space-y-6">
                    <OrdersSection orders={orders} />
                    <FavoritesSection />
                    <ValuationsSection />
                    <RecentlyViewed />
                </div>

                <div className="space-y-6">
                    <PersonalData profile={profile} />
                    <CartCard />
                    <HelpCard />
                    <PrivacyCard />
                </div>
            </div>
        </div>
    );
}

/* Tarjeta con título, usada por todas las secciones */
function Panel({ id, title, action, children, className }: { id?: string; title: string; action?: ReactNode; children: ReactNode; className?: string }) {
    return (
        <section id={id} className={cn("card p-5 md:p-6", className)}>
            <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
                {action}
            </div>
            {children}
        </section>
    );
}

function OrdersSection({ orders }: { orders: Order[] }) {
    const [showAll, setShowAll] = useState(false);
    const visible = showAll ? orders : orders.slice(0, 3);

    return (
        <Panel id="pedidos" title="Mis pedidos" action={orders.length > 0 && <span className="badge-neutral">{orders.length}</span>}>
            {orders.length === 0 ? (
                <div className="flex flex-col items-center gap-4 rounded-2xl bg-gray-50 px-6 py-10 text-center">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-gray-900 ring-1 ring-inset ring-gray-200">
                        <Package size={22} />
                    </span>
                    <div className="space-y-1">
                        <p className="font-semibold text-gray-900">Aún no has hecho ningún pedido</p>
                        <p className="text-sm text-gray-500">Cuando finalices una compra, aparecerá aquí con todos sus detalles.</p>
                    </div>
                    <Link to="/catalog" className="btn-primary px-5 py-3">
                        Explorar catálogo <ArrowRight size={16} />
                    </Link>
                </div>
            ) : (
                <div className="space-y-3">
                    <ul className="space-y-3">
                        {visible.map(order => <OrderCard key={order.number} order={order} />)}
                    </ul>
                    {orders.length > 3 && (
                        <button type="button" onClick={() => setShowAll(v => !v)} className="btn-secondary w-full py-2.5">
                            {showAll ? "Ver menos" : `Ver los ${orders.length} pedidos`}
                        </button>
                    )}
                </div>
            )}
        </Panel>
    );
}

function OrderCard({ order }: { order: Order }) {
    const units = order.lines.reduce((n, l) => n + l.quantity, 0);
    const thumbs = order.lines.slice(0, 3);
    const extra = order.lines.length - thumbs.length;

    return (
        <li>
            {/* <details> nativo: desplegable accesible y sin JavaScript */}
            <details className="group rounded-2xl border border-gray-200 bg-white transition-colors duration-300 open:border-gray-300">
                <summary className="flex cursor-pointer list-none items-center gap-4 p-4 [&::-webkit-details-marker]:hidden">
                    <div className="flex shrink-0 -space-x-3">
                        {thumbs.map(l => (
                            <span key={l.productId + l.color + l.storage} className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl bg-gray-50 ring-2 ring-white">
                                {l.image ? <img src={l.image} alt="" width={48} height={48} loading="lazy" className="h-full w-full object-contain p-1" /> : <ShoppingBag size={18} className="text-gray-300" />}
                            </span>
                        ))}
                        {extra > 0 && (
                            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100 text-xs font-semibold text-gray-600 ring-2 ring-white">+{extra}</span>
                        )}
                    </div>
                    <div className="min-w-0 flex-1">
                        <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-semibold text-gray-900">{order.number}</span>
                            <span className="badge bg-emerald-50 text-emerald-800">Confirmado</span>
                        </p>
                        <p className="text-xs text-gray-500">
                            {dateFormat.format(order.createdAt)} · {units} {units === 1 ? "producto" : "productos"}
                        </p>
                    </div>
                    <span className="shrink-0 font-bold tabular-nums text-gray-900">{formatPrice(order.total)}</span>
                    <ChevronDown size={18} className="shrink-0 text-gray-400 transition-transform duration-300 group-open:rotate-180" aria-hidden="true" />
                </summary>

                <div className="space-y-3 border-t border-gray-100 p-4">
                    <ul className="space-y-3">
                        {order.lines.map(l => (
                            <li key={l.productId + l.color + l.storage + l.status} className="flex items-center gap-3 text-sm">
                                <Link to={`/products/details/${l.productId}`} className="min-w-0 flex-1">
                                    <span className="block truncate font-medium text-gray-900 hover:underline">{l.name}</span>
                                    <span className="block text-xs text-gray-500">{l.status} · {formatStorage(l.storage)} · {l.color}</span>
                                </Link>
                                <span className="shrink-0 text-xs text-gray-500">×{l.quantity}</span>
                                <span className="w-20 shrink-0 text-right tabular-nums text-gray-900">{formatPrice(l.price * l.quantity)}</span>
                            </li>
                        ))}
                    </ul>
                    {order.savings > 0 && (
                        <p className="text-xs text-emerald-700">Ahorraste {formatPrice(order.savings)} frente a comprarlo nuevo.</p>
                    )}
                    <p className="text-xs text-gray-400">Pedido de demostración: no se realizó ningún cargo.</p>
                </div>
            </details>
        </li>
    );
}

function FavoritesSection() {
    const favorites = useFavorites();

    const remove = (fav: FavoriteProduct) => {
        const index = removeFavorite(fav.id);
        toast({
            title: "Eliminado de favoritos",
            description: fav.name,
            image: fav.image,
            action: { label: "Deshacer", onClick: () => addFavorite(fav, index) },
        });
    };

    return (
        <Panel id="favoritos" title="Favoritos" action={favorites.length > 0 && <span className="badge-neutral">{favorites.length}</span>}>
            {favorites.length === 0 ? (
                <div className="flex flex-col items-center gap-4 rounded-2xl bg-gray-50 px-6 py-10 text-center">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-gray-900 ring-1 ring-inset ring-gray-200">
                        <Heart size={22} />
                    </span>
                    <div className="space-y-1">
                        <p className="font-semibold text-gray-900">Aún no tienes favoritos</p>
                        <p className="text-sm text-gray-500">Pulsa el corazón de cualquier producto para guardarlo aquí y compararlo después.</p>
                    </div>
                    <Link to="/catalog" className="btn-secondary px-5 py-3">
                        Explorar catálogo <ArrowRight size={16} />
                    </Link>
                </div>
            ) : (
                <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {favorites.map(f => (
                        <li key={f.id} className="relative">
                            <Link to={`/products/details/${f.id}`} className="group block space-y-2">
                                <span className="flex aspect-square items-center justify-center overflow-hidden rounded-xl bg-gray-50 p-3 transition-colors duration-300 group-hover:bg-gray-100">
                                    {f.image
                                        ? <img src={f.image} alt="" width={160} height={160} loading="lazy" decoding="async" className="h-full w-full object-contain mix-blend-multiply" />
                                        : <ShoppingBag size={24} className="text-gray-300" />}
                                </span>
                                <span className="block truncate text-sm font-medium text-gray-900 group-hover:underline">{f.name}</span>
                                {f.minPrice !== undefined && (
                                    <span className="block text-xs text-gray-500">
                                        Desde <span className="font-semibold tabular-nums text-gray-900">{formatPrice(f.minPrice)}</span>
                                    </span>
                                )}
                            </Link>
                            <button
                                type="button"
                                onClick={() => remove(f)}
                                aria-label={`Quitar ${f.name} de favoritos`}
                                title="Quitar de favoritos"
                                className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-gray-500 shadow-card transition-colors duration-300 hover:text-gray-900"
                            >
                                <X size={14} />
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </Panel>
    );
}

function ValuationsSection() {
    const valuations = useValuations();
    if (valuations.length === 0) return null;

    return (
        <Panel
            id="tasaciones"
            title="Mis tasaciones"
            action={<Link to="/vender" className="text-xs font-semibold text-gray-500 transition-colors duration-300 hover:text-gray-900">Nueva tasación</Link>}
        >
            <ul className="space-y-3">
                {valuations.map(v => <ValuationCard key={v.id} valuation={v} />)}
            </ul>
        </Panel>
    );
}

function ValuationCard({ valuation: v }: { valuation: Valuation }) {
    // Se calcula al pintar: la caducidad depende de la hora actual
    const daysLeft = Math.ceil((v.expiresAt - Date.now()) / 86_400_000);
    const expired = daysLeft <= 0;

    return (
        <li className="flex items-center gap-4 rounded-2xl border border-gray-200 p-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gray-50 p-1">
                {v.image ? <img src={v.image} alt="" width={48} height={48} loading="lazy" className="h-full w-full object-contain mix-blend-multiply" /> : <BadgeEuro size={18} className="text-gray-300" />}
            </span>
            <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-gray-900">{v.name} · {formatStorage(v.storage)}</p>
                <p className="truncate text-xs text-gray-500">{v.condition.slice(1).join(" · ")}</p>
                <p className={cn("mt-1 text-xs font-medium", expired ? "text-red-600" : "text-emerald-700")}>
                    {expired ? "Oferta caducada" : `Válida ${daysLeft === 1 ? "1 día más" : `${daysLeft} días más`}`}
                </p>
            </div>
            <span className={cn("shrink-0 text-right font-bold tabular-nums", expired ? "text-gray-400 line-through" : "text-gray-900")}>
                {v.offer > 0 ? formatPrice(v.offer) : "Reciclaje"}
            </span>
            <button
                type="button"
                onClick={() => removeValuation(v.id)}
                aria-label={`Eliminar la tasación de ${v.name}`}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-gray-400 transition-colors duration-300 hover:bg-gray-100 hover:text-gray-900"
            >
                <X size={15} />
            </button>
        </li>
    );
}

function RecentlyViewed() {
    const recent = useRecentlyViewed();
    if (recent.length === 0) return null;

    return (
        <Panel
            title="Vistos recientemente"
            action={
                <button type="button" onClick={clearRecentlyViewed} className="text-xs font-semibold text-gray-500 transition-colors duration-300 hover:text-gray-900">
                    Borrar historial
                </button>
            }
        >
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {recent.map(p => (
                    <li key={p.id}>
                        <Link to={`/products/details/${p.id}`} className="group block space-y-2">
                            <span className="flex aspect-square items-center justify-center overflow-hidden rounded-xl bg-gray-50 p-3 transition-colors duration-300 group-hover:bg-gray-100">
                                {p.image
                                    ? <img src={p.image} alt="" width={160} height={160} loading="lazy" decoding="async" className="h-full w-full object-contain" />
                                    : <ShoppingBag size={24} className="text-gray-300" />}
                            </span>
                            <span className="block truncate text-sm font-medium text-gray-900 group-hover:underline">{p.name}</span>
                            {p.minPrice !== undefined && (
                                <span className="block text-xs text-gray-500">Desde <span className="font-semibold tabular-nums text-gray-900">{formatPrice(p.minPrice)}</span></span>
                            )}
                        </Link>
                    </li>
                ))}
            </ul>
        </Panel>
    );
}

const inputClass = "h-11 w-full rounded-xl border border-gray-200 bg-white px-3.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none";

function PersonalData({ profile }: { profile: ProfileData }) {
    // El formulario se reinicia (key) si los datos cambian desde otra pestaña o al borrarlos
    return <PersonalDataForm key={JSON.stringify(profile)} profile={profile} />;
}

function PersonalDataForm({ profile }: { profile: ProfileData }) {
    const [form, setForm] = useState(profile);
    const dirty = form.name !== profile.name || form.email !== profile.email || form.phone !== profile.phone;

    const field = (key: keyof ProfileData) => ({
        value: form[key],
        onChange: (e: { target: { value: string } }) => setForm(f => ({ ...f, [key]: e.target.value })),
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        saveProfile(form);
        toast({ tone: "success", title: "Datos guardados", description: "Se usarán en tus próximas compras." });
    };

    return (
        <Panel title="Datos personales">
            <form onSubmit={submit} className="space-y-3">
                <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-gray-600">Nombre y apellidos</span>
                    <input {...field("name")} autoComplete="name" placeholder="Tu nombre" className={inputClass} />
                </label>
                <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-gray-600">Correo electrónico</span>
                    <input {...field("email")} type="email" autoComplete="email" placeholder="tu@email.com" className={inputClass} />
                </label>
                <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-gray-600">Teléfono <span className="text-gray-400">(opcional)</span></span>
                    <input {...field("phone")} type="tel" autoComplete="tel" placeholder="600 000 000" className={inputClass} />
                </label>
                <button type="submit" disabled={!dirty} className="btn-primary mt-1 w-full">
                    Guardar cambios
                </button>
            </form>
        </Panel>
    );
}

function CartCard() {
    const { count, subtotal } = useCart();
    return (
        <Link to="/cart" className="card-interactive group flex items-center gap-4 p-5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-900">
                <ShoppingBag size={20} />
            </span>
            <span className="min-w-0 flex-1">
                <span className="block font-semibold text-gray-900">Tu cesta</span>
                <span className="block text-sm text-gray-500">
                    {count > 0 ? <>{count} {count === 1 ? "producto" : "productos"} · <span className="tabular-nums">{formatPrice(subtotal)}</span></> : "Está vacía"}
                </span>
            </span>
            <ChevronRight size={18} className="shrink-0 text-gray-300 transition-colors duration-300 group-hover:text-gray-900" />
        </Link>
    );
}

function HelpCard() {
    return (
        <Panel title="Ayuda e información" className="pb-2 md:pb-3">
            <ul className="-mx-2 divide-y divide-gray-100">
                {helpLinks.map(({ icon: Icon, label, text, to }) => (
                    <li key={label}>
                        <Link to={to} className="group flex items-center gap-3 rounded-xl px-2 py-3 transition-colors duration-300 hover:bg-gray-50">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-700">
                                <Icon size={17} />
                            </span>
                            <span className="min-w-0 flex-1">
                                <span className="block text-sm font-semibold text-gray-900">{label}</span>
                                <span className="block truncate text-xs text-gray-500">{text}</span>
                            </span>
                            <ChevronRight size={16} className="shrink-0 text-gray-300 transition-colors duration-300 group-hover:text-gray-900" />
                        </Link>
                    </li>
                ))}
            </ul>
        </Panel>
    );
}

function PrivacyCard() {
    const [confirming, setConfirming] = useState(false);

    const erase = () => {
        clearAccountData();
        setConfirming(false);
        toast({ title: "Datos borrados", description: "Se han eliminado tus datos, pedidos, favoritos, tasaciones, historial y cesta de este navegador." });
    };

    return (
        <section className="rounded-2xl border border-dashed border-gray-300 p-5">
            <p className="flex items-start gap-2.5 text-sm text-gray-600">
                <Lock size={16} className="mt-0.5 shrink-0 text-gray-400" />
                <span>Tus datos, pedidos, favoritos, tasaciones e historial se guardan <b className="font-semibold text-gray-900">solo en este navegador</b>. No se envían a ningún servidor.</span>
            </p>
            {confirming ? (
                <div className="mt-4 flex gap-2">
                    <button type="button" onClick={() => setConfirming(false)} className="btn-secondary flex-1 py-2.5">Cancelar</button>
                    <button type="button" onClick={erase} className="btn flex-1 bg-red-600 py-2.5 text-white hover:bg-red-700">Sí, borrar todo</button>
                </div>
            ) : (
                <button
                    type="button"
                    onClick={() => setConfirming(true)}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-semibold text-red-600 transition-colors duration-300 hover:bg-red-50"
                >
                    <Trash2 size={15} /> Borrar mis datos
                </button>
            )}
            <p className="sr-only" aria-live="polite">{confirming ? "Confirma que quieres borrar todos tus datos." : ""}</p>
        </section>
    );
}
