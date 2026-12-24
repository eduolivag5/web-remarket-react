import { ReactNode } from "react";
import { BadgeCheck, Leaf, PiggyBank } from "lucide-react";
import PageHeader, { Crumb } from "../PageHeader";

interface CategoryHeroProps {
    crumbs: Crumb[];
    title?: string;
    isLoading?: boolean;
    description: ReactNode;
}

const facts = [
    { icon: PiggyBank, value: "Hasta -70%", label: "frente a nuevo" },
    { icon: BadgeCheck, value: "25 controles", label: "de calidad" },
    { icon: Leaf, value: "-80% CO₂", label: "que comprar nuevo" },
];

/* Cabecera de categoría: título y descripción + cifras clave en un bloque destacado */
export default function CategoryHero({ crumbs, title, isLoading, description }: CategoryHeroProps) {
    return (
        <section className="card overflow-hidden">
            <div className="grid gap-6 p-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-end md:gap-10 md:p-10">
                <PageHeader crumbs={crumbs} title={title} isLoading={isLoading} description={description} />
                <dl className="grid grid-cols-3 gap-3 md:w-[420px]">
                    {facts.map(({ icon: Icon, value, label }) => (
                        <div key={value} className="rounded-2xl bg-gray-50 p-4">
                            <Icon size={18} className="mb-3 text-emerald-700" />
                            <dt className="text-sm font-bold text-gray-900 md:text-base">{value}</dt>
                            <dd className="text-xs text-gray-500">{label}</dd>
                        </div>
                    ))}
                </dl>
            </div>
        </section>
    );
}
