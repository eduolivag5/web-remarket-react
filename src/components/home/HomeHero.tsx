import { Link } from "react-router-dom";
import { ArrowRight, Star, ShieldCheck, Truck, RefreshCw, Leaf } from "lucide-react";
import { ctfImage } from "../../lib/images";

const stats = [
    { value: "+15 M", label: "clientes" },
    { value: "25", label: "puntos de control" },
    { value: "-70%", label: "frente a nuevo" },
];

const benefits = [
    { icon: ShieldCheck, title: "24 meses de garantía" },
    { icon: Truck, title: "Envío gratis 48-72 h" },
    { icon: RefreshCw, title: "30 días de prueba" },
    { icon: Leaf, title: "Menos residuos" },
];

export default function HomeHero() {
    return (
        <section className="space-y-4">
            <div className="grid gap-4 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
                {/* Texto: directamente sobre la página, sin tarjeta */}
                <div className="relative flex flex-col justify-between gap-8 py-2 lg:py-6 lg:pr-8">
                    <div aria-hidden="true" className="pointer-events-none absolute -top-24 left-8 h-80 w-80 bg-[radial-gradient(closest-side,theme(colors.brand.DEFAULT/45%),transparent)]" />
                    <div className="relative space-y-5">
                        <span className="badge-brand">
                            <Star size={12} className="fill-gray-900 text-gray-900" />
                            Tecnología reacondicionada por expertos
                        </span>
                        <h1 className="font-dm-serif text-4xl leading-[1.05] tracking-tight text-gray-900 text-balance sm:text-5xl xl:text-6xl">
                            Sácale partido a la tecnología, <span className="highlight">no al planeta</span>
                        </h1>
                        <p className="max-w-lg text-base text-gray-500 md:text-lg">
                            Móviles, tablets y portátiles como nuevos, revisados en 25 puntos y hasta un 70% más baratos.
                        </p>
                        <div className="flex flex-wrap gap-3">
                            <Link to="/category/1" className="btn-primary px-6 py-3.5">
                                Ver móviles <ArrowRight size={16} />
                            </Link>
                            <Link to="/catalog" className="btn-secondary px-6 py-3.5">
                                Explorar catálogo
                            </Link>
                        </div>
                    </div>

                    <dl className="relative grid grid-cols-3 gap-4 border-t border-gray-200/80 pt-6">
                        {stats.map(({ value, label }) => (
                            <div key={label}>
                                <dt className="text-2xl font-bold tabular-nums text-gray-900 md:text-3xl">{value}</dt>
                                {/* En móvil reserva 2 líneas: el texto no cambia de alto al cargar la fuente */}
                                <dd className="min-h-8 text-xs leading-4 text-gray-500 md:min-h-0 md:text-sm md:leading-5">{label}</dd>
                            </div>
                        ))}
                    </dl>
                </div>

                {/* Imagen principal (Contentful, 608x406): se carga con prioridad */}
                <Link to="/category/1" className="relative block overflow-hidden rounded-2xl bg-[#6b3a1c] lg:rounded-3xl">
                    <img
                        src={ctfImage("3qpjqKF5u4bQWwt1fjLyrb/967057d1d615bcf0a81058228716594f/dca479cb-85f5-4eda-b88f-dd57699d118b.png")}
                        width={608}
                        height={406}
                        alt="Un iPhone reacondicionado reciente junto a un iPhone antiguo sobre una mesa de madera"
                        fetchPriority="high"
                        className="h-full w-full object-cover"
                    />
                    <span className="absolute bottom-4 left-4 rounded-full bg-brand px-4 py-2 text-sm font-semibold text-gray-900 shadow-card">
                        Renueva tu móvil, no el planeta
                    </span>
                </Link>
            </div>

            {/* Ventajas: fila libre entre líneas finas, sin tarjetas */}
            <ul className="grid grid-cols-2 gap-x-6 gap-y-4 border-y border-gray-200/80 py-5 md:grid-cols-4">
                {benefits.map(({ icon: Icon, title }) => (
                    <li key={title} className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand text-gray-900">
                            <Icon size={18} />
                        </span>
                        <span className="text-sm font-semibold text-gray-900">{title}</span>
                    </li>
                ))}
            </ul>
        </section>
    );
}
