import { Product } from "../types";

/* Colores que devuelve la API -> muestra visual */
const COLOR_HEX: Record<string, string> = {
    "negro": "#1f2023",
    "negro espacial": "#2b2c30",
    "gris": "#9a9ca1",
    "gris oscuro": "#4a4b50",
    "gris espacial": "#5f6166",
    "plata": "#d9dadc",
    "blanco": "#f5f5f2",
    "blanco estrella": "#f3efe6",
    "beige": "#e4d6bf",
    "oro": "#e6cc95",
    "oro rosa": "#ecc5b6",
    "bronce": "#b08d6b",
    "rosa": "#f4c6cf",
    "azul": "#4a74b8",
    "azul oscuro": "#1f3557",
    "azul cielo": "#a7c7e7",
    "verde": "#8fae94",
    "púrpura": "#b8a7d6",
    "amarillo": "#f5e08a",
    "rojo": "#c8303a",
    "rojo oscuro": "#7d1f2a",
    "morado oscuro": "#594f63",
    "violeta": "#a78bce",
    "violeta oscuro": "#4b3b6b",
    "medianoche": "#232a31",
    "grafito": "#54524f",
    "aluminio": "#c9cbcd",
    "plata azul": "#c3ccd6",
    "marrón": "#7a5a43",
    "naranja": "#f08a3c",
    "naranja cósmico": "#e8763b",
    "coral": "#f28b74",
    "cal": "#d9ea7a",
    "teal": "#3d8f8c",
    "verde azulado": "#4f8f8a",
    "verde alpino": "#55685a",
    "azul alpino": "#5d7d9a",
    "azul marino": "#1f2f4d",
    "azul pacifico": "#2f4f63",
    "azul turquesa": "#3fb5c4",
    "azul ultramar": "#4b5fd1",
    "titanio azul": "#3f4a5a",
    "titanio blanco": "#ecebe6",
    "titanio negro": "#3a3a3c",
    "titanio natural": "#bcb6aa",
    "titanio color desierto": "#bfa48a",
};

export function colorHex(name: string) {
    return COLOR_HEX[name.trim().toLowerCase()] ?? "#cbd5e1";
}

export function formatStorage(gb: number) {
    return gb >= 1000 ? `${gb / 1000} TB` : `${gb} GB`;
}

export function priceRange(product: Product) {
    const values = product.prices.map(p => p.price);
    const min = Math.min(...values);
    const max = Math.max(...values);
    return {
        min,
        max,
        savings: max - min,
        discount: max > min ? Math.round(((max - min) / max) * 100) : 0,
    };
}

/* Estados que ofrece la API (status id -> nombre), en orden de calidad */
export const CONDITIONS = [
    { id: 1, name: "Correcto", hint: "Marcas de uso visibles" },
    { id: 2, name: "Muy bueno", hint: "Microarañazos leves" },
    { id: 3, name: "Excelente", hint: "Casi como nuevo" },
    { id: 4, name: "Premium", hint: "Impecable, batería nueva" },
];

/* Categorías fijas de la tienda (coinciden con la API) */
export const CATEGORIES = [
    { id: 1, name: "Móviles", slug: "moviles" },
    { id: 2, name: "Tablets", slug: "tablets" },
    { id: 4, name: "Portátiles", slug: "portatiles" },
];
