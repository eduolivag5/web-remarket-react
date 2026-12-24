import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import HomeHero from "../components/home/HomeHero";
import CategoryTiles from "../components/home/CategoryTiles";
import ProductTabs from "../components/home/ProductTabs";
import BudgetTiles from "../components/home/BudgetTiles";
import HowItWorks from "../components/home/HowItWorks";
import Newsletter from "../components/home/Newsletter";
import TrendingSearches from "../components/TrendingSearches";
import ReviewsList from "../components/ReviewsList";
import ProductsList from "../components/ProductsList";
import LifestyleCards from "../components/home/LifestyleCards";
import { FAQ } from "../components/FAQ";
import { useQuery } from "@tanstack/react-query";
import { productsQuery } from "../api/queries";

const ecoStats = [
    { value: "-80%", label: "de emisiones de CO₂ frente a uno nuevo" },
    { value: "x10", label: "su peso en materias primas que no se extraen" },
    { value: "25", label: "puntos de control antes de venderse" },
];

export default function Home() {
    // Chollos: los más caros por debajo de 300 € (filtrado y ordenado en el servidor)
    const deals = useQuery(productsQuery({ maxPrice: 300, sort: "price_desc", limit: 12 }));

    useEffect(() => {
        document.title = "Productos reacondicionados y mejores para el planeta | ReMarket";
    }, []);

    return (
        <div className="space-y-12 md:space-y-16">
            <HomeHero />

            <CategoryTiles />

            <ProductTabs />

            <TrendingSearches />

            {(deals.isPending || (deals.data?.length ?? 0) > 0) && (
                <ProductsList
                    title="Chollos por menos de 300 €"
                    subtitle="Gama alta de generaciones recientes a precio de gama media."
                    items={deals.data}
                    isLoading={deals.isPending}
                    action={<Link to="/catalog?maxPrice=300&sort=price_desc" className="link-arrow">Ver todos <ArrowRight size={16} /></Link>}
                />
            )}

            <BudgetTiles />

            <HowItWorks />

            {/* Sostenibilidad */}
            <section className="relative overflow-hidden rounded-3xl bg-emerald-950 text-white">
                <div aria-hidden="true" className="pointer-events-none absolute -right-48 -top-48 h-[28rem] w-[28rem] bg-[radial-gradient(closest-side,theme(colors.brand.DEFAULT/15%),transparent)]" />
                <div className="relative grid gap-10 px-6 py-10 md:px-12 md:py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center">
                    <div className="space-y-5">
                        <span className="inline-flex rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-brand">
                            Impacto ambiental
                        </span>
                        <h2 className="font-dm-serif text-3xl leading-tight md:text-4xl">
                            La tecnología reacondicionada <span className="text-brand">ayuda al planeta</span>
                        </h2>
                        <p className="max-w-lg text-sm leading-relaxed text-emerald-100/90 md:text-base">
                            Creemos en un mundo que hace más con lo que ya tiene. Cada compra reduce la huella de carbono y evita residuos electrónicos.
                        </p>
                        <Link to="/end-fast-tech" className="btn-brand">
                            Únete al movimiento <ArrowRight size={16} />
                        </Link>
                    </div>
                    <dl className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
                        {ecoStats.map((s) => (
                            <div key={s.value} className="flex items-center gap-5 rounded-2xl bg-white/[0.06] p-5 ring-1 ring-inset ring-white/10">
                                <dt className="w-20 shrink-0 font-dm-serif text-4xl text-brand">{s.value}</dt>
                                <dd className="text-sm text-emerald-100/90">{s.label}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </section>

            <ReviewsList />

            <LifestyleCards />

            <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
                <FAQ />
                <Newsletter />
            </div>
        </div>
    );
}
