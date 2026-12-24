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
    { id: 4, name: "Prémium", hint: "Impecable, batería nueva" },
];

/* Categorías fijas de la tienda (coinciden con la API) */
export const CATEGORIES = [
    { id: 1, name: "Móviles", slug: "moviles" },
    { id: 2, name: "Tablets", slug: "tablets" },
    { id: 4, name: "Portátiles", slug: "portatiles" },
];
