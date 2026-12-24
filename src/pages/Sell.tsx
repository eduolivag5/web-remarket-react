import { ReactNode, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
    ArrowRight, BadgeEuro, Check, Laptop, PackageOpen, Recycle, RotateCcw, Search, Smartphone, Tablet, Truck, X,
} from "lucide-react";
import PageHeader from "../components/PageHeader";
import { ChoiceCard, choiceTitle } from "../components/item-details/ConfigStep";
import { DemoNotice } from "../components/info/InfoPage";
import { productsQuery } from "../api/queries";
import { Product } from "../types";
import { saveValuation, VALUATION_DAYS } from "../lib/account";
import { CATEGORIES, formatStorage } from "../lib/product";
import { toast } from "../lib/toast";
import { cn, formatPrice } from "../lib/utils";
import { usePageTitle } from "../lib/usePageTitle";
import {
    computeValuation, ConditionAnswers, conditionQuestions, describeAnswers, MIN_OFFER, referencePrice,
} from "../lib/valuation";

const categoryIcons: Record<number, typeof Smartphone> = { 1: Smartphone, 2: Tablet, 4: Laptop };

const howItWorks = [
    { icon: BadgeEuro, title: "Tasa en 2 minutos", text: "Elige tu modelo y cuéntanos su estado." },
    { icon: Truck, title: "Envío gratis", text: "Te mandamos una etiqueta prepagada." },
    { icon: PackageOpen, title: "Cobra en 5 días", text: "Lo revisamos y te pagamos por transferencia." },
];

/* Retrasa un valor (p. ej. lo que se escribe en el buscador) para no pedir a la API en cada tecla */
function useDebounced<T>(value: T, ms = 300) {
    const [debounced, setDebounced] = useState(value);
    useEffect(() => {
        const t = setTimeout(() => setDebounced(value), ms);
        return () => clearTimeout(t);
    }, [value, ms]);
    return debounced;
}

export default function Sell() {
    usePageTitle("Vende tu móvil", "Descubre al momento cuánto te damos por tu móvil, tablet o portátil usado. Envío gratis y pago en 5 días.");

    const [category, setCategory] = useState(CATEGORIES[0].id);
    const [product, setProduct] = useState<Product | null>(null);
    const [storage, setStorage] = useState<number | null>(null);
    const [answers, setAnswers] = useState<ConditionAnswers>({});
    const [saved, setSaved] = useState(false);

    const pickProduct = (p: Product | null) => {
        setProduct(p);
        const storages = p ? [...p.storages].sort((a, b) => a - b) : [];
        setStorage(storages.length === 1 ? storages[0] : null);
        setAnswers({});
        setSaved(false);
    };

    const answer = (id: keyof ConditionAnswers, value: string) => {
        setAnswers(a => ({ ...a, [id]: value }));
        setSaved(false);
    };

    const result = useMemo(
        () => (product && storage !== null ? computeValuation(product, storage, answers) : null),
        [product, storage, answers],
    );

    const save = () => {
        if (!product || storage === null || !result?.complete) return;
        const now = Date.now();
        saveValuation({
            id: `${product.id}-${now}`,
            productId: product.id,
            name: product.nameShort,
            image: product.images[0],
            storage,
            condition: describeAnswers(answers),
            offer: result.recycle ? 0 : result.offer,
            createdAt: now,
            expiresAt: now + VALUATION_DAYS * 24 * 60 * 60 * 1000,
        });
        setSaved(true);
        toast({
            tone: "success",
            title: "Oferta guardada",
            description: `${product.nameShort} · válida ${VALUATION_DAYS} días`,
            image: product.images[0],
            action: { label: "Ver en Mi cuenta", to: "/profile#tasaciones" },
        });
    };

    const restart = () => {
        pickProduct(null);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    return (
        <div className="space-y-10 md:space-y-12">
            <div className="space-y-8">
                <PageHeader
                    crumbs={[{ label: "Inicio", to: "/" }, { label: "Vende tu móvil" }]}
                    title={<>Dale una segunda vida y <span className="highlight">cobra por ello</span></>}
                    description="Descubre al momento cuánto te damos por tu móvil, tablet o portátil. Sin compromiso: si no te convence la oferta, no pasa nada."
                />
                <ol className="grid gap-6 border-y border-gray-200/80 py-6 sm:grid-cols-3">
                    {howItWorks.map(({ icon: Icon, title, text }, i) => (
                        <li key={title} className="flex items-start gap-3">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-gray-900">
                                <Icon size={19} aria-hidden="true" />
                            </span>
                            <span>
                                <span className="block font-semibold text-gray-900">{i + 1}. {title}</span>
                                <span className="block text-sm text-gray-500">{text}</span>
                            </span>
                        </li>
                    ))}
                </ol>
            </div>

            <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-12">
                <div className="min-w-0 space-y-10">
                    <Step n={1} title="¿Qué quieres vender?" done={!!product}>
                        {product ? (
                            <div className="flex items-center gap-4 rounded-2xl border border-gray-900 bg-brand-soft p-3 pr-4 shadow-[0_0_0_1px_theme(colors.gray.900)]">
                                <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-1.5">
                                    <img src={product.images[0]} alt="" className="h-full w-full object-contain" />
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className={cn(choiceTitle, "block")}>{product.nameShort}</span>
                                    <span className="block text-xs text-gray-500">
                                        Lo vendemos reacondicionado desde {formatPrice(Math.min(...product.prices.map(p => p.price)))}
                                    </span>
                                </span>
                                <button type="button" onClick={() => pickProduct(null)} className="btn-secondary shrink-0 px-3.5 py-2 text-sm">
                                    Cambiar
                                </button>
                            </div>
                        ) : (
                            <ModelPicker category={category} setCategory={setCategory} onPick={pickProduct} />
                        )}
                    </Step>

                    <Step n={2} title="¿Qué capacidad tiene?" done={storage !== null} disabled={!product}>
                        {product && (
                            <div role="radiogroup" aria-label="Capacidad" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                                {[...product.storages].sort((a, b) => a - b).map(gb => (
                                    <ChoiceCard key={gb} selected={storage === gb} onSelect={() => { setStorage(gb); setSaved(false); }} className="py-3 text-center">
                                        <span className="text-base font-semibold text-gray-900">{formatStorage(gb)}</span>
                                    </ChoiceCard>
                                ))}
                            </div>
                        )}
                    </Step>

                    <Step n={3} title="¿En qué estado está?" done={!!result?.complete} disabled={storage === null}>
                        {storage !== null && (
                            <div className="space-y-8">
                                {conditionQuestions.map(q => (
                                    <fieldset key={q.id} className="space-y-3">
                                        <legend className="mb-3 font-semibold text-gray-900">{q.title}</legend>
                                        <div role="radiogroup" aria-label={q.title} className="grid gap-2 sm:grid-cols-2">
                                            {q.options.map(o => (
                                                <ChoiceCard key={o.value} selected={answers[q.id] === o.value} onSelect={() => answer(q.id, o.value)}>
                                                    <span className="flex items-center justify-between gap-3">
                                                        <span className={choiceTitle}>{o.label}</span>
                                                        {answers[q.id] === o.value && <Check size={16} className="shrink-0 text-gray-900" aria-hidden="true" />}
                                                    </span>
                                                    <span className="mt-1 block text-sm text-gray-500">{o.hint}</span>
                                                </ChoiceCard>
                                            ))}
                                        </div>
                                    </fieldset>
                                ))}
                            </div>
                        )}
                    </Step>
                </div>

                <aside className="lg:sticky lg:top-36">
                    <div className="card overflow-hidden">
                        <div className="space-y-1 border-b border-gray-100 p-5">
                            <p className="text-sm font-semibold text-gray-900">Tu tasación</p>
                            <p className="text-xs text-gray-500">
                                {!product
                                    ? "Elige un modelo para empezar."
                                    : storage === null
                                        ? "Ahora, elige la capacidad."
                                        : result?.complete
                                            ? "Oferta lista. Puedes guardarla y aceptarla más adelante."
                                            : `Responde ${conditionQuestions.filter(q => !answers[q.id]).length} preguntas más.`}
                            </p>
                        </div>

                        {product && storage !== null && result ? (
                            <div className="space-y-5 p-5">
                                <div className="flex items-center gap-3">
                                    <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gray-50 p-1">
                                        <img src={product.images[0]} alt="" className="h-full w-full object-contain mix-blend-multiply" />
                                    </span>
                                    <span className="min-w-0">
                                        <span className="block truncate text-sm font-semibold text-gray-900">{product.nameShort}</span>
                                        <span className="block text-xs text-gray-500">{formatStorage(storage)}</span>
                                    </span>
                                </div>

                                <dl className="space-y-2 text-sm">
                                    <div className="flex justify-between gap-3">
                                        <dt className="text-gray-500">Valor en perfecto estado</dt>
                                        <dd className="tabular-nums text-gray-900">{formatPrice(result.base)}</dd>
                                    </div>
                                    {result.lines.map(l => (
                                        <div key={l.label} className="flex justify-between gap-3">
                                            <dt className="text-gray-500">{l.label}</dt>
                                            <dd className="tabular-nums text-red-600">{formatPrice(l.amount)}</dd>
                                        </div>
                                    ))}
                                </dl>

                                <div className="rounded-2xl bg-gray-900 p-5 text-white">
                                    {result.recycle ? (
                                        <>
                                            <p className="flex items-center gap-2 text-sm text-gray-300"><Recycle size={16} /> Te lo reciclamos gratis</p>
                                            <p className="mt-1 text-sm leading-relaxed text-gray-300">
                                                Su valor estimado es menor de {formatPrice(MIN_OFFER)}. Te enviamos la etiqueta y nos encargamos de reciclarlo de forma responsable.
                                            </p>
                                        </>
                                    ) : (
                                        <>
                                            <p className="text-sm text-gray-300">{result.complete ? "Te ofrecemos" : "Oferta estimada (hasta)"}</p>
                                            <p className="mt-1 text-4xl font-bold tabular-nums text-brand">{formatPrice(result.offer)}</p>
                                            <p className="mt-2 text-xs text-gray-400">
                                                Es el {Math.round((result.offer / referencePrice(product, storage)) * 100)}% de lo que cuesta reacondicionado.
                                            </p>
                                        </>
                                    )}
                                </div>

                                {result.complete && (
                                    <div className="space-y-2">
                                        <button type="button" onClick={save} disabled={saved} className="btn-primary w-full py-3">
                                            {saved ? <><Check size={16} /> Oferta guardada</> : "Guardar oferta"}
                                        </button>
                                        {saved && (
                                            <Link to="/profile#tasaciones" className="btn-secondary w-full py-3">
                                                Ver en Mi cuenta <ArrowRight size={16} />
                                            </Link>
                                        )}
                                        <button type="button" onClick={restart} className="flex w-full items-center justify-center gap-1.5 py-2 text-sm font-semibold text-gray-500 transition-colors duration-300 hover:text-gray-900">
                                            <RotateCcw size={14} /> Tasar otro dispositivo
                                        </button>
                                    </div>
                                )}
                                <p className="text-xs text-gray-400">
                                    Oferta válida {VALUATION_DAYS} días. Si al revisarlo el estado no coincide, te proponemos otra o te lo devolvemos gratis.
                                </p>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center gap-3 px-5 py-10 text-center">
                                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gray-50 text-gray-400">
                                    <BadgeEuro size={22} />
                                </span>
                                <p className="text-sm text-gray-500">Aquí verás tu oferta al momento.</p>
                            </div>
                        )}
                    </div>
                </aside>
            </div>

            <DemoNotice>
                ReMarket es un proyecto de demostración: la tasación es orientativa, se calcula a partir de los precios del
                catálogo y no se compra ningún dispositivo.
            </DemoNotice>
        </div>
    );
}

function Step({ n, title, done, disabled, children }: { n: number; title: string; done: boolean; disabled?: boolean; children: ReactNode }) {
    return (
        <section className={cn("space-y-5 transition-opacity duration-300", disabled && "opacity-50")} aria-disabled={disabled || undefined}>
            <div className="flex items-center gap-3">
                <span className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold transition-colors duration-300",
                    done ? "bg-brand text-gray-900" : "bg-gray-900 text-white",
                )}>
                    {done ? <Check size={16} /> : n}
                </span>
                <h2 className="text-xl font-semibold tracking-tight text-gray-900">{title}</h2>
            </div>
            {children}
        </section>
    );
}

function ModelPicker({ category, setCategory, onPick }: { category: number; setCategory: (id: number) => void; onPick: (p: Product) => void }) {
    const [search, setSearch] = useState("");
    const term = useDebounced(search.trim());

    const { data, isPending, isError, isFetching } = useQuery({
        ...productsQuery({ category, search: term || undefined, limit: 8, sort: term ? undefined : "newest" }),
        placeholderData: keepPreviousData,
    });

    return (
        <div className="space-y-4">
            <div role="radiogroup" aria-label="Tipo de dispositivo" className="flex flex-wrap gap-2">
                {CATEGORIES.map(({ id, name }) => {
                    const Icon = categoryIcons[id] ?? Smartphone;
                    const active = id === category;
                    return (
                        <button
                            key={id}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => setCategory(id)}
                            className={cn(
                                "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors duration-300",
                                active ? "border-gray-900 bg-gray-900 text-white" : "border-gray-200 bg-white text-gray-700 hover:border-gray-900",
                            )}
                        >
                            <Icon size={15} /> {name}
                        </button>
                    );
                })}
            </div>

            <div className="relative">
                <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" aria-hidden="true" />
                <input
                    type="search"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Busca tu modelo: iPhone 13, Galaxy S22…"
                    aria-label="Buscar modelo"
                    className="h-12 w-full rounded-xl border border-gray-200 bg-white pl-11 pr-11 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
                />
                {search && (
                    <button
                        type="button"
                        onClick={() => setSearch("")}
                        aria-label="Borrar búsqueda"
                        className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-gray-400 transition-colors duration-300 hover:bg-gray-100 hover:text-gray-900"
                    >
                        <X size={16} />
                    </button>
                )}
            </div>

            <p className="text-xs text-gray-500" aria-live="polite">
                {term ? `Resultados para «${term}»` : "Modelos más recientes. Si no ves el tuyo, búscalo."}
            </p>

            {isPending ? (
                <ul className="grid gap-2 sm:grid-cols-2" aria-busy="true">
                    {Array.from({ length: 6 }, (_, i) => <li key={i} className="h-[74px] animate-pulse rounded-xl bg-gray-200/60" />)}
                </ul>
            ) : isError && !data ? (
                <p className="rounded-xl bg-gray-50 p-5 text-sm text-gray-500">No hemos podido cargar los modelos. Inténtalo de nuevo en unos segundos.</p>
            ) : data && data.length === 0 ? (
                <p className="rounded-xl bg-gray-50 p-5 text-sm text-gray-500">
                    No encontramos «{term}» en {CATEGORIES.find(c => c.id === category)?.name.toLowerCase()}. Prueba con otro nombre o cambia el tipo de dispositivo.
                </p>
            ) : (
                <ul className={cn("grid gap-2 transition-opacity duration-300 sm:grid-cols-2", isFetching && "opacity-60")}>
                    {data?.map(p => (
                        // min-w-0: los nombres largos se recortan en vez de ensanchar la cuadrícula
                        <li key={p.id} className="min-w-0">
                            <button
                                type="button"
                                onClick={() => onPick(p)}
                                className="group flex w-full items-center gap-3 rounded-xl border border-gray-200 bg-white p-2.5 pr-3 text-left transition-colors duration-300 hover:border-gray-400"
                            >
                                <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-50 p-1">
                                    <img src={p.images[0]} alt="" loading="lazy" decoding="async" className="h-full w-full object-contain mix-blend-multiply" />
                                </span>
                                <span className="min-w-0 flex-1 truncate text-sm font-semibold text-gray-900">{p.nameShort}</span>
                                <ArrowRight size={16} className="shrink-0 text-gray-300 transition-colors duration-300 group-hover:text-gray-900" />
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
