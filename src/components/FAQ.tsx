import { Link } from "react-router-dom";
import { ArrowRight, ChevronDown } from "lucide-react";
import { faqList } from "../data";
import SectionHeader from "./SectionHeader";

/* Acordeón con <details> nativo: sin JavaScript extra, accesible por defecto */
export function FAQ() {
    return (
        <section id="faq">
            <SectionHeader
                eyebrow="Ayuda"
                title="Preguntas frecuentes"
                action={
                    <Link to="/ayuda" className="inline-flex items-center gap-1 text-sm font-semibold text-gray-900 transition-colors duration-300 hover:text-gray-600">
                        Ver todas <ArrowRight size={15} />
                    </Link>
                }
            />
            <div className="divide-y divide-gray-200/80 border-y border-gray-200/80">
                {faqList.map((q) => (
                    <details key={q.question} className="group py-1">
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-sm font-semibold text-gray-900 md:text-base [&::-webkit-details-marker]:hidden">
                            {q.question}
                            <ChevronDown size={18} className="shrink-0 text-gray-400 transition-transform duration-300 group-open:rotate-180" />
                        </summary>
                        <p className="pb-5 pr-8 text-sm leading-relaxed text-gray-600">{q.answer}</p>
                    </details>
                ))}
            </div>
        </section>
    )
}
