import { Dispatch, SetStateAction } from "react";
import { Check } from "lucide-react";
import { Product } from "../../types";
import { Gallery } from "../Gallery";
import { colorHex } from "../../lib/product";
import { ChoiceCard, ConfigStep, PriceTag, choiceTitle } from "./ConfigStep";

interface ColorsOptionsProps {
    itemImages: Product["images"]
    itemColors: Product["colors"]
    selectedColor: string
    setSelectedColor: Dispatch<SetStateAction<string>>
    colorPrices: Record<string, number>
}

/* ¿El color es claro? (para el check encima de la muestra) */
function isLight(hex: string) {
    const n = parseInt(hex.slice(1), 16);
    const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    return 0.299 * r + 0.587 * g + 0.114 * b > 160;
}

export default function ColorsOptions({ itemImages, itemColors, selectedColor, setSelectedColor, colorPrices }: ColorsOptionsProps) {
    return (
        <ConfigStep
            id="colors-options"
            step={4}
            title="Selecciona el color"
            visual={<Gallery image_urls={itemImages.map((src) => ({ src, tags: [], title: "" }))} />}
            next={{ id: "price-result", label: "Ver mi configuración" }}
        >
            <p className="text-sm text-gray-500">
                Color elegido: <b className="font-semibold text-gray-900">{selectedColor}</b>
            </p>

            <div role="radiogroup" aria-label="Color" className="grid gap-2 sm:grid-cols-2">
                {itemColors.map((color) => {
                    const hex = colorHex(color);
                    const selected = selectedColor === color;
                    const extra = colorPrices[color];
                    return (
                        <ChoiceCard
                            key={color}
                            selected={selected}
                            onSelect={() => setSelectedColor(color)}
                            className="flex items-center gap-3"
                        >
                            {/* Muestra de color plano */}
                            <span
                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full ring-1 ring-inset ring-black/10"
                                style={{ backgroundColor: hex }}
                            >
                                {selected && <Check size={16} strokeWidth={3} className={isLight(hex) ? "text-gray-900" : "text-white"} />}
                            </span>
                            <span className={`min-w-0 flex-1 ${choiceTitle}`}>{color}</span>
                            <PriceTag extra={extra} />
                        </ChoiceCard>
                    );
                })}
            </div>
        </ConfigStep>
    );
}
