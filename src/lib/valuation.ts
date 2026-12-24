import { Product } from "../types";

/*
 * Tasación orientativa de "Vende tu móvil" (demo, sin backend).
 * Parte del precio al que la tienda vende el modelo reacondicionado en su estado más barato
 * (más el suplemento de capacidad que aplica la ficha) y descuenta según el estado declarado.
 */

/* Parte del precio de venta que se ofrece por un dispositivo en perfecto estado */
const BUYBACK_RATE = 0.55;
/* Si no funciona todo, la oferta se reduce a esta fracción */
const BROKEN_FACTOR = 0.3;
/* Por debajo de este importe se ofrece reciclarlo gratis */
export const MIN_OFFER = 15;

export interface ConditionOption {
    value: string;
    label: string;
    hint: string;
    /* Fracción del valor de partida que se descuenta */
    deduction: number;
}

export interface ConditionQuestion {
    id: "works" | "screen" | "body" | "battery";
    title: string;
    short: string;
    options: ConditionOption[];
}

export const conditionQuestions: ConditionQuestion[] = [
    {
        id: "works",
        title: "¿Se enciende y funciona todo correctamente?",
        short: "Funcionamiento",
        options: [
            { value: "yes", label: "Sí, todo funciona", hint: "Pantalla táctil, cámaras, botones, sonido y carga", deduction: 0 },
            { value: "no", label: "No, algo falla", hint: "No enciende, no carga o alguna función no va", deduction: 0 },
        ],
    },
    {
        id: "screen",
        title: "¿Cómo está la pantalla?",
        short: "Pantalla",
        options: [
            { value: "perfect", label: "Impecable", hint: "Sin ningún arañazo", deduction: 0 },
            { value: "light", label: "Arañazos leves", hint: "Solo se ven con luz directa", deduction: 0.08 },
            { value: "visible", label: "Arañazos visibles", hint: "Se ven con la pantalla encendida", deduction: 0.2 },
            { value: "broken", label: "Rota o con manchas", hint: "Grietas, píxeles muertos o manchas", deduction: 0.45 },
        ],
    },
    {
        id: "body",
        title: "¿Y la carcasa?",
        short: "Carcasa",
        options: [
            { value: "perfect", label: "Impecable", hint: "Como recién sacada de la caja", deduction: 0 },
            { value: "light", label: "Marcas leves", hint: "Pequeños roces en bordes o esquinas", deduction: 0.05 },
            { value: "dents", label: "Golpes visibles", hint: "Abolladuras, grietas o pintura saltada", deduction: 0.15 },
        ],
    },
    {
        id: "battery",
        title: "¿Qué capacidad tiene la batería?",
        short: "Batería",
        options: [
            { value: "high", label: "Más del 85%", hint: "Lo ves en Ajustes › Batería", deduction: 0 },
            { value: "mid", label: "Entre 80% y 85%", hint: "Dura menos que al principio", deduction: 0.05 },
            { value: "low", label: "Menos del 80% o no lo sé", hint: "Hay que cargarlo a menudo", deduction: 0.12 },
        ],
    },
];

export type ConditionAnswers = Partial<Record<ConditionQuestion["id"], string>>;

/* Precio de venta reacondicionado de referencia para esa capacidad (mismo suplemento que la ficha) */
export function referencePrice(product: Product, storage: number) {
    const lowest = Math.min(...product.prices.map(p => p.price));
    const index = Math.max(0, product.storages.indexOf(storage));
    return lowest + index * 30;
}

export interface ValuationLine {
    label: string;
    amount: number;
}

export interface ValuationResult {
    base: number;
    lines: ValuationLine[];
    offer: number;
    recycle: boolean;
    complete: boolean;
}

const roundDown5 = (n: number) => Math.max(0, Math.floor(n / 5) * 5);

export function computeValuation(product: Product, storage: number, answers: ConditionAnswers): ValuationResult {
    const base = Math.round(referencePrice(product, storage) * BUYBACK_RATE);
    const lines: ValuationLine[] = [];
    let value = base;

    for (const q of conditionQuestions) {
        if (q.id === "works") continue;
        const option = q.options.find(o => o.value === answers[q.id]);
        if (option && option.deduction > 0) {
            const amount = -Math.round(base * option.deduction);
            lines.push({ label: `${q.short}: ${option.label.toLowerCase()}`, amount });
            value += amount;
        }
    }

    if (answers.works === "no") {
        const amount = -Math.round(value * (1 - BROKEN_FACTOR));
        lines.push({ label: "No funciona correctamente", amount });
        value += amount;
    }

    const offer = roundDown5(value);
    const complete = conditionQuestions.every(q => answers[q.id] !== undefined);
    return { base, lines, offer, recycle: offer < MIN_OFFER, complete };
}

/* Resumen legible del estado declarado, para guardarlo con la oferta */
export function describeAnswers(answers: ConditionAnswers) {
    return conditionQuestions.flatMap(q => {
        const option = q.options.find(o => o.value === answers[q.id]);
        return option ? [`${q.short}: ${option.label}`] : [];
    });
}
