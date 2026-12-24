import { FormEvent, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
    ArrowRight, BatteryCharging, ChevronDown, Clock, CreditCard, Mail, MessageCircle, Phone, Search, ShieldCheck,
    Smartphone, Truck, User, Wallet, X,
} from "lucide-react";
import InfoPage, { DemoNotice, TocItem } from "../components/info/InfoPage";
import SectionHeader from "../components/SectionHeader";
import Select from "../components/ui/Select";
import { helpTopics, HelpQuestion } from "../data/help";
import { useOrders, useProfile } from "../lib/account";
import { toast } from "../lib/toast";
import { usePageTitle } from "../lib/usePageTitle";

const topicIcons: Record<string, typeof Truck> = {
    pedidos: Truck,
    estados: Smartphone,
    bateria: BatteryCharging,
    garantia: ShieldCheck,
    pagos: CreditCard,
    vender: Wallet,
    cuenta: User,
};

const toc: TocItem[] = [...helpTopics.map(t => ({ id: t.id, label: t.title })), { id: "contacto", label: "Contacto" }];

/* Sin tildes ni mayúsculas: "bateria" encuentra "batería" */
const normalize = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export default function Help() {
    usePageTitle("Centro de ayuda", "Resuelve tus dudas sobre pedidos, envíos, estados, batería, garantía y pagos, o contacta con ReMarket.");
    const [query, setQuery] = useState("");

    const q = normalize(query.trim());
    const results = useMemo(() => {
        if (!q) return [];
        return helpTopics.flatMap(t =>
            t.questions.filter(item => normalize(`${item.question} ${item.answer}`).includes(q)).map(item => ({ ...item, topic: t.title })),
        );
    }, [q]);

    return (
        <InfoPage
            crumb="Centro de ayuda"
            title={<>¿En qué te <span className="highlight">ayudamos</span>?</>}
            description="Busca tu duda o elige un tema. Si no encuentras la respuesta, escríbenos y te contestamos en menos de 24 horas laborables."
            toc={toc}
            intro={
                <div className="space-y-8">
                    <div className="relative max-w-2xl">
                        <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" aria-hidden="true" />
                        <input
                            type="search"
                            value={query}
                            onChange={e => setQuery(e.target.value)}
                            placeholder="Busca: devolución, batería, plazos…"
                            aria-label="Buscar en el centro de ayuda"
                            className="h-14 w-full rounded-2xl border border-gray-200 bg-white pl-11 pr-12 text-base text-gray-900 shadow-card placeholder:text-gray-400 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
                        />
                        {query && (
                            <button
                                type="button"
                                onClick={() => setQuery("")}
                                aria-label="Borrar búsqueda"
                                className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-gray-400 transition-colors duration-300 hover:bg-gray-100 hover:text-gray-900"
                            >
                                <X size={16} />
                            </button>
                        )}
                    </div>

                    {!q && (
                        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
                            {helpTopics.map(t => {
                                const Icon = topicIcons[t.id] ?? MessageCircle;
                                return (
                                    <li key={t.id}>
                                        <a href={`#${t.id}`} className="card-interactive group flex h-full flex-col gap-3 p-4">
                                            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-gray-900">
                                                <Icon size={19} />
                                            </span>
                                            <span>
                                                <span className="block text-sm font-semibold text-gray-900">{t.title}</span>
                                                <span className="block text-xs leading-snug text-gray-500">{t.description}</span>
                                            </span>
                                        </a>
                                    </li>
                                );
                            })}
                            <li>
                                <a href="#contacto" className="group flex h-full flex-col gap-3 rounded-2xl bg-gray-900 p-4 text-white transition-colors duration-300 hover:bg-gray-800">
                                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-gray-900">
                                        <MessageCircle size={19} />
                                    </span>
                                    <span>
                                        <span className="block text-sm font-semibold">Contactar</span>
                                        <span className="block text-xs leading-snug text-gray-300">Te respondemos en 24 h</span>
                                    </span>
                                </a>
                            </li>
                        </ul>
                    )}
                </div>
            }
        >
            {q ? (
                <section aria-live="polite" data-help-results className="space-y-4">
                    <p className="text-sm text-gray-500">
                        {results.length === 0
                            ? <>No hay resultados para «{query.trim()}». Prueba con otra palabra o <a href="#contacto" className="font-semibold text-gray-900 underline decoration-brand-strong decoration-2 underline-offset-2">escríbenos</a>.</>
                            : <>{results.length} {results.length === 1 ? "resultado" : "resultados"} para «{query.trim()}»</>}
                    </p>
                    {results.length > 0 && <QuestionList questions={results} showTopic />}
                </section>
            ) : (
                helpTopics.map(t => (
                    <section key={t.id} id={t.id} className="space-y-2">
                        <h2 className="text-xl font-bold tracking-tight text-gray-900">{t.title}</h2>
                        <QuestionList questions={t.questions} />
                    </section>
                ))
            )}

            <ContactSection />
        </InfoPage>
    );
}

function QuestionList({ questions, showTopic = false }: { questions: (HelpQuestion & { topic?: string })[]; showTopic?: boolean }) {
    return (
        <div className="divide-y divide-gray-200/80 border-y border-gray-200/80">
            {questions.map(item => (
                <details key={item.question} className="group py-1">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-sm font-semibold text-gray-900 md:text-base [&::-webkit-details-marker]:hidden">
                        <span>
                            {showTopic && item.topic && <span className="mb-1 block text-xs font-medium text-gray-400">{item.topic}</span>}
                            {item.question}
                        </span>
                        <ChevronDown size={18} className="shrink-0 text-gray-400 transition-transform duration-300 group-open:rotate-180" aria-hidden="true" />
                    </summary>
                    <div className="space-y-3 pb-5 pr-8 text-sm leading-relaxed text-gray-600">
                        <p>{item.answer}</p>
                        {item.link && (
                            <Link to={item.link.to} className="inline-flex items-center gap-1 font-semibold text-gray-900 transition-colors duration-300 hover:text-gray-600">
                                {item.link.label} <ArrowRight size={14} />
                            </Link>
                        )}
                    </div>
                </details>
            ))}
        </div>
    );
}

type Reason = "pedido" | "garantia" | "devolucion" | "venta" | "otro";

const reasons: { value: Reason; label: string }[] = [
    { value: "pedido", label: "Un pedido o un envío" },
    { value: "garantia", label: "Un problema con mi dispositivo" },
    { value: "devolucion", label: "Quiero devolver un producto" },
    { value: "venta", label: "Vender mi dispositivo" },
    { value: "otro", label: "Otra consulta" },
];

const channels = [
    { icon: Mail, label: "Correo", value: "hola@remarket.example" },
    { icon: Phone, label: "Teléfono", value: "900 000 000 (gratuito)" },
    { icon: Clock, label: "Horario", value: "L–V, de 9:00 a 19:00" },
];

const inputClass = "h-11 w-full rounded-xl border border-gray-200 bg-white px-3.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none";

function ContactSection() {
    const profile = useProfile();
    const orders = useOrders();
    const [form, setForm] = useState({ name: profile.name, email: profile.email, order: "", message: "" });
    const [reason, setReason] = useState<Reason>("pedido");
    const [sent, setSent] = useState<string | null>(null);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const field = (key: keyof typeof form) => ({
        value: form[key],
        onChange: (e: { target: { value: string } }) => setForm(f => ({ ...f, [key]: e.target.value })),
        "aria-invalid": errors[key] ? true : undefined,
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        const next: Record<string, string> = {};
        if (!form.name.trim()) next.name = "Escribe tu nombre.";
        if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) next.email = "Escribe un correo válido.";
        if (form.message.trim().length < 10) next.message = "Cuéntanos un poco más (mínimo 10 caracteres).";
        setErrors(next);
        if (Object.keys(next).length) return;

        // Demo: no se envía nada, solo se simula la respuesta
        const ticket = `RM-${Math.floor(100000 + Math.random() * 900000)}`;
        setSent(ticket);
        toast({ tone: "success", title: "Mensaje enviado", description: `Consulta ${ticket}. Te responderemos en menos de 24 h.` });
    };

    const reset = () => {
        setSent(null);
        setForm(f => ({ ...f, order: "", message: "" }));
    };

    return (
        <section id="contacto" className="space-y-6">
            <SectionHeader eyebrow="Contacto" title="¿No encuentras lo que buscas?" subtitle="Escríbenos y te respondemos en menos de 24 horas laborables." />

            <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_220px]">
                <div className="card p-5 md:p-6">
                    {sent ? (
                        <div className="flex flex-col items-center gap-4 py-8 text-center">
                            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand text-gray-900">
                                <Mail size={22} />
                            </span>
                            <div className="space-y-1">
                                <p className="text-lg font-semibold text-gray-900">¡Gracias, {form.name.split(/\s+/)[0]}!</p>
                                <p className="text-sm text-gray-500">
                                    Hemos recibido tu consulta <b className="font-semibold text-gray-900">{sent}</b>. Te escribiremos a {form.email}.
                                </p>
                                <p className="text-xs text-gray-400">Es una demo: el mensaje no se ha enviado a ningún sitio.</p>
                            </div>
                            <button type="button" onClick={reset} className="btn-secondary px-5 py-2.5">Enviar otra consulta</button>
                        </div>
                    ) : (
                        <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
                            <label className="block space-y-1.5">
                                <span className="text-xs font-medium text-gray-600">Nombre</span>
                                <input {...field("name")} autoComplete="name" placeholder="Tu nombre" className={inputClass} />
                                {errors.name && <span className="block text-xs text-red-600">{errors.name}</span>}
                            </label>
                            <label className="block space-y-1.5">
                                <span className="text-xs font-medium text-gray-600">Correo electrónico</span>
                                <input {...field("email")} type="email" autoComplete="email" placeholder="tu@email.com" className={inputClass} />
                                {errors.email && <span className="block text-xs text-red-600">{errors.email}</span>}
                            </label>
                            <div className="space-y-1.5">
                                <span className="text-xs font-medium text-gray-600">Motivo</span>
                                <Select value={reason} options={reasons} onChange={setReason} label="Motivo de la consulta" />
                            </div>
                            <label className="block space-y-1.5">
                                <span className="text-xs font-medium text-gray-600">Nº de pedido <span className="text-gray-400">(opcional)</span></span>
                                <input {...field("order")} list="help-orders" placeholder={orders[0]?.number ?? "RM-000000"} className={inputClass} />
                                {orders.length > 0 && (
                                    <datalist id="help-orders">
                                        {orders.map(o => <option key={o.number} value={o.number} />)}
                                    </datalist>
                                )}
                            </label>
                            <label className="block space-y-1.5 sm:col-span-2">
                                <span className="text-xs font-medium text-gray-600">Mensaje</span>
                                <textarea
                                    {...field("message")}
                                    rows={5}
                                    placeholder="Cuéntanos en qué podemos ayudarte"
                                    className="w-full resize-y rounded-xl border border-gray-200 bg-white px-3.5 py-3 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none"
                                />
                                {errors.message && <span className="block text-xs text-red-600">{errors.message}</span>}
                            </label>
                            <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
                                <p className="text-xs text-gray-400">
                                    Al enviar aceptas la <Link to="/privacidad" className="underline underline-offset-2 hover:text-gray-900">política de privacidad</Link>.
                                </p>
                                <button type="submit" className="btn-primary px-6 py-3">Enviar mensaje</button>
                            </div>
                        </form>
                    )}
                </div>

                <ul className="space-y-5 md:pt-2">
                    {channels.map(({ icon: Icon, label, value }) => (
                        <li key={label} className="flex items-start gap-3">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-gray-700 ring-1 ring-inset ring-gray-200">
                                <Icon size={17} />
                            </span>
                            <span>
                                <span className="block text-xs text-gray-500">{label}</span>
                                <span className="block text-sm font-semibold text-gray-900">{value}</span>
                            </span>
                        </li>
                    ))}
                </ul>
            </div>

            <DemoNotice>
                ReMarket es un proyecto de demostración: el formulario no envía mensajes y los datos de contacto son ficticios.
            </DemoNotice>
        </section>
    );
}
