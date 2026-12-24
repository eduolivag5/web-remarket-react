import { Dispatch, SetStateAction } from "react";
import { formatPrice, goToStep } from "../../lib/utils";
import { ConfigStep, OptionCard } from "./ConfigStep";

interface StorageOptionsProps {
    storageOptionsList: number[]
    selectedStorage: number
    setSelectedStorage: Dispatch<SetStateAction<number>>
    storagePrices: Record<number, number>
}

const formatStorage = (gb: number) => (gb >= 1000 ? `${gb / 1000} TB` : `${gb} GB`);

export default function StorageOptions({ storageOptionsList, selectedStorage, setSelectedStorage, storagePrices }: StorageOptionsProps) {
    const handleSelect = (storage: number) => {
        setSelectedStorage(storage);
        goToStep("colors-options");
    };

    return (
        <ConfigStep
            id="storage-options"
            step={3}
            title="Selecciona el almacenamiento"
            visual={
                <img
                    src="/step-storage.avif"
                    alt="Opciones de almacenamiento"
                    loading="lazy"
                    decoding="async"
                    className="aspect-square w-full rounded-2xl bg-gray-50 object-cover"
                />
            }
        >
            <div role="radiogroup" aria-label="Almacenamiento" className="grid gap-2 sm:grid-cols-2">
                {storageOptionsList.map((storage) => (
                    <OptionCard
                        key={storage}
                        selected={selectedStorage === storage}
                        onSelect={() => handleSelect(storage)}
                        label={formatStorage(storage)}
                        aside={storagePrices[storage] === 0 ? "Incluido" : `+${formatPrice(storagePrices[storage])}`}
                    />
                ))}
            </div>
        </ConfigStep>
    );
}
