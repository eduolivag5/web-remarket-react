import { Dispatch, SetStateAction } from "react";
import { Product } from "../../types";
import { Gallery } from "../Gallery";
import { formatPrice, goToStep } from "../../lib/utils";
import { ConfigStep, OptionCard } from "./ConfigStep";

interface ColorsOptionsProps {
    itemImages: Product["images"]
    itemColors: Product["colors"]
    selectedColor: string
    setSelectedColor: Dispatch<SetStateAction<string>>
    colorPrices: Record<string, number>
}

export default function ColorsOptions({ itemImages, itemColors, selectedColor, setSelectedColor, colorPrices }: ColorsOptionsProps) {
    const handleSelect = (color: string) => {
        setSelectedColor(color);
        goToStep("price-result");
    };

    return (
        <ConfigStep
            id="colors-options"
            step={4}
            title="Selecciona el color"
            visual={<Gallery image_urls={itemImages.map((src) => ({ src, tags: [], title: "" }))} />}
        >
            <div role="radiogroup" aria-label="Color" className="grid gap-2 sm:grid-cols-2">
                {itemColors.map((color) => (
                    <OptionCard
                        key={color}
                        selected={selectedColor === color}
                        onSelect={() => handleSelect(color)}
                        label={color}
                        aside={!colorPrices[color] ? "Incluido" : `+${formatPrice(colorPrices[color])}`}
                    />
                ))}
            </div>
        </ConfigStep>
    );
}
