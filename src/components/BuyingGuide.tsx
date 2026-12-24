import { CONDITIONS } from "../lib/product";
import SectionHeader from "./SectionHeader";

const conditionColors = ["bg-gray-300", "bg-sky-400", "bg-emerald-500", "bg-amber-400"];

/* Guía rápida: qué significa cada estado y consejos de compra */
export default function BuyingGuide({ categoryName }: { categoryName?: string }) {
    const what = categoryName?.toLowerCase() ?? "dispositivos";

    return (
        <section className="card p-6 md:p-10">
            <SectionHeader eyebrow="Guía de compra" title="¿Qué estado elijo?" />

            <ol className="space-y-3">
                {CONDITIONS.map((c, i) => (
                    <li key={c.id} className="flex items-start gap-4 rounded-2xl bg-gray-50 p-4">
                        <span className="mt-0.5 flex gap-0.5" aria-hidden="true">
                            {CONDITIONS.map((_, j) => (
                                <span key={j} className={`h-4 w-1.5 rounded-full ${j <= i ? conditionColors[i] : "bg-gray-200"}`} />
                            ))}
                        </span>
                        <div>
                            <p className="text-sm font-semibold text-gray-900">{c.name}</p>
                            <p className="text-sm text-gray-500">{c.hint}. Funciona como el primer día y tiene la misma garantía.</p>
                        </div>
                    </li>
                ))}
            </ol>

            <div className="mt-6 space-y-2 text-sm leading-relaxed text-gray-600">
                <p>
                    Todos los {what} pasan los mismos controles técnicos: <b className="font-semibold text-gray-900">el estado solo afecta a la estética</b>,
                    nunca al funcionamiento. Si vas a usar funda, "Correcto" o "Muy bueno" te dan el mejor precio.
                </p>
                <p>
                    ¿Buscas un regalo o quieres que parezca nuevo? Elige "Excelente" o "Prémium".
                </p>
            </div>
        </section>
    );
}
