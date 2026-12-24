import { Review } from "../../types";

/* Las fotos vienen a 1920px: el CDN las redimensiona al tamaño en que se muestran */
export function reviewImage(src: string, width: number) {
    return src.replace(/width%3D\d+/, `width%3D${width}`);
}

/* Iniciales para el avatar: "Judith García" -> "JG" */
export function initials(name: string) {
    return name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0]!.toUpperCase())
        .join("");
}

/* Color de avatar estable por nombre (siempre el mismo para la misma persona) */
const AVATAR_TONES = [
    "bg-emerald-100 text-emerald-800",
    "bg-sky-100 text-sky-800",
    "bg-violet-100 text-violet-800",
    "bg-amber-100 text-amber-800",
    "bg-rose-100 text-rose-800",
    "bg-teal-100 text-teal-800",
];

export function avatarTone(name: string) {
    let hash = 0;
    for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
    return AVATAR_TONES[hash % AVATAR_TONES.length];
}

/* Media y distribución por estrellas (5★ … 1★) */
export function summarize(reviews: Review[]) {
    const total = reviews.length;
    const average = total ? reviews.reduce((s, r) => s + r.stars, 0) / total : 0;
    const distribution = [5, 4, 3, 2, 1].map((star) => {
        const count = reviews.filter((r) => Math.round(r.stars) === star).length;
        return { star, count, pct: total ? (count / total) * 100 : 0 };
    });
    return { total, average, distribution };
}

/*
 * Reseña destacada: la mejor valorada y, entre ellas, la de longitud media
 * (ni una frase suelta ni un texto larguísimo que ocupe toda la pantalla).
 */
const IDEAL_MIN = 100;
const IDEAL_MAX = 280;

const distanceToIdeal = (length: number) =>
    length < IDEAL_MIN ? IDEAL_MIN - length : length > IDEAL_MAX ? length - IDEAL_MAX : 0;

export function pickFeatured(reviews: Review[]) {
    return [...reviews].sort((a, b) =>
        b.stars - a.stars
        || distanceToIdeal(a.comment.length) - distanceToIdeal(b.comment.length)
        || b.comment.length - a.comment.length
    )[0];
}
