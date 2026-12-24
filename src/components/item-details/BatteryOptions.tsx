import { Dispatch, SetStateAction } from "react";
import { BatteryFull } from "lucide-react";
import { BatteryOption } from "../../types";
import { formatPrice, goToStep } from "../../lib/utils";
import { ConfigStep, OptionCard } from "./ConfigStep";

interface BatteryOptionsProps {
    batteryOptionsList: BatteryOption[]
    selectedBattery: BatteryOption
    setSelectedBattery: Dispatch<SetStateAction<BatteryOption>>
    batteryPrices: Record<string, number>
}

export default function BatteryOptions({ batteryOptionsList, selectedBattery, setSelectedBattery, batteryPrices }: BatteryOptionsProps) {
    const handleSelect = (battery: BatteryOption) => {
        setSelectedBattery(battery);
        goToStep("storage-options");
    };

    return (
        <ConfigStep
            id="battery-options"
            step={2}
            title="Selecciona la batería"
            visual={
                <img
                    src="/step-battery.avif"
                    alt="Opciones de batería"
                    loading="lazy"
                    decoding="async"
                    className="aspect-square w-full rounded-2xl bg-gray-50 object-cover"
                />
            }
        >
            <div className="flex items-center gap-3 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-900">
                <BatteryFull size={20} className="shrink-0 text-emerald-700" />
                Todos los productos tienen garantizada una batería en buen estado.
            </div>
            <div role="radiogroup" aria-label="Batería" className="space-y-2">
                {batteryOptionsList.map((battery) => (
                    <OptionCard
                        key={battery.title}
                        selected={selectedBattery.title === battery.title}
                        onSelect={() => handleSelect(battery)}
                        label={battery.title}
                        description={battery.description}
                        aside={batteryPrices[battery.title] === 0 ? "Incluido" : `+${formatPrice(batteryPrices[battery.title])}`}
                    />
                ))}
            </div>
        </ConfigStep>
    );
}
