import { Check, Minus, PackageCheck, Search, Smile } from "lucide-react";
import SectionHeader from "../SectionHeader";

const steps = [
    { icon: Search, title: "Elige tu dispositivo", text: "Compara estados, capacidades y colores. Siempre ves el precio final." },
    { icon: PackageCheck, title: "Lo recibes en 48-72 h", text: "Envío gratuito, revisado por técnicos y con todos sus accesorios." },
    { icon: Smile, title: "Pruébalo 30 días", text: "Si no te convence, lo devuelves gratis. Y tienes 24 meses de garantía." },
];

const comparison = [
    { label: "Precio", refurb: "Hasta -70%", fresh: "Precio completo" },
    { label: "Garantía", refurb: "24 meses", fresh: "24 meses" },
    { label: "Periodo de prueba", refurb: "30 días", fresh: "14 días" },
    { label: "Revisión técnica", refurb: true, fresh: false },
    { label: "Emisiones de CO₂", refurb: "-80%", fresh: "100%" },
];

const Cell = ({ value, highlight }: { value: string | boolean; highlight?: boolean }) =>
    typeof value === "boolean" ? (
        value ? <Check size={18} className="mx-auto text-emerald-600" aria-label="Sí" /> : <Minus size={18} className="mx-auto text-gray-300" aria-label="No" />
    ) : (
        <span className={highlight ? "font-semibold text-gray-900" : "text-gray-500"}>{value}</span>
    );

/* Cómo funciona (3 pasos) + comparativa reacondicionado vs nuevo */
export default function HowItWorks() {
    return (
        <section className="grid items-start gap-8 lg:grid-cols-2 lg:gap-12">
            {/* Pasos: contenido libre; la comparativa sí va en tarjeta (es una tabla) */}
            <div>
                <SectionHeader eyebrow="Así de fácil" title="Cómo funciona" />
                <ol className="space-y-5">
                    {steps.map(({ icon: Icon, title, text }, i) => (
                        <li key={title} className="flex gap-4">
                            <div className="relative flex flex-col items-center">
                                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gray-900 text-white">
                                    <Icon size={20} />
                                </span>
                                {i < steps.length - 1 && <span className="mt-2 w-px flex-1 bg-gray-200" aria-hidden="true" />}
                            </div>
                            <div className="pb-1">
                                <p className="text-xs font-semibold text-gray-400">Paso {i + 1}</p>
                                <p className="font-semibold text-gray-900">{title}</p>
                                <p className="text-sm text-gray-500">{text}</p>
                            </div>
                        </li>
                    ))}
                </ol>
            </div>

            <div className="card p-6 md:p-8">
                <SectionHeader eyebrow="Compara" title="Reacondicionado vs. nuevo" />
                <table className="w-full text-sm">
                    <thead>
                        <tr className="text-xs text-gray-500">
                            <th className="pb-3 text-left font-medium" />
                            <th className="pb-3 font-semibold text-gray-900">
                                <span className="rounded-full bg-brand px-3 py-1">Reacondicionado</span>
                            </th>
                            <th className="pb-3 font-medium">Nuevo</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {comparison.map((row) => (
                            <tr key={row.label}>
                                <td className="whitespace-nowrap py-3.5 pr-3 text-gray-700">{row.label}</td>
                                <td className="py-3.5 text-center"><Cell value={row.refurb} highlight /></td>
                                <td className="py-3.5 text-center"><Cell value={row.fresh} /></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
