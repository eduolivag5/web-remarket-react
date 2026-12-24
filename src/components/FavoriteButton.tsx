import { MouseEvent } from "react";
import { Heart } from "lucide-react";
import { Product } from "../types";
import { addFavorite, favoriteFromProduct, removeFavorite, useFavorites } from "../lib/account";
import { toast } from "../lib/toast";
import { cn } from "../lib/utils";

interface FavoriteButtonProps {
    product: Product;
    /* "card": botón pequeño sobre la foto de una tarjeta; "large": junto al botón principal de la ficha */
    variant?: "card" | "large";
    className?: string;
}

/* Corazón para guardar un producto en favoritos (se guarda en este navegador) */
export default function FavoriteButton({ product, variant = "card", className }: FavoriteButtonProps) {
    const favorites = useFavorites();
    const active = favorites.some(f => f.id === product.id);

    const toggle = (e: MouseEvent) => {
        // En las tarjetas el botón está sobre el enlace al producto: no debe abrirlo
        e.preventDefault();
        e.stopPropagation();

        if (active) {
            const entry = favorites.find(f => f.id === product.id)!;
            const index = removeFavorite(product.id);
            toast({
                title: "Eliminado de favoritos",
                description: product.nameShort,
                image: product.images[0],
                action: { label: "Deshacer", onClick: () => addFavorite(entry, index) },
            });
        } else {
            addFavorite(favoriteFromProduct(product));
            toast({
                tone: "success",
                title: "Guardado en favoritos",
                description: product.nameShort,
                image: product.images[0],
                action: { label: "Ver favoritos", to: "/profile#favoritos" },
            });
        }
    };

    const size = variant === "large" ? 20 : 16;

    return (
        <button
            type="button"
            onClick={toggle}
            aria-pressed={active}
            aria-label={active ? `Quitar ${product.nameShort} de favoritos` : `Añadir ${product.nameShort} a favoritos`}
            title={active ? "Quitar de favoritos" : "Añadir a favoritos"}
            className={cn(
                "inline-flex shrink-0 items-center justify-center rounded-full transition-colors duration-300",
                variant === "large"
                    ? "h-[52px] w-[52px] rounded-xl border border-gray-200 bg-white hover:bg-gray-50"
                    : "h-8 w-8 bg-white/95 shadow-card hover:bg-white",
                active ? "text-rose-500" : "text-gray-600 hover:text-gray-900",
                className,
            )}
        >
            <Heart size={size} className={cn("transition-transform duration-300", active && "scale-110 fill-current")} />
        </button>
    );
}
