import { Dispatch, SetStateAction } from "react";
import { BatteryFull, BatteryMedium, Check, X } from "lucide-react";
import { BatteryOption } from "../../types";
import { ChoiceCard, ConfigStep, PriceTag, choiceTitle } from "./ConfigStep";
import { batteryInfo } from "./configOptions";

interface BatteryOptionsProps {
    batteryOptionsList: BatteryOption[]
    selectedBattery: BatteryOption
    setSelectedBattery: Dispatch<SetStateAction<BatteryOption>>
    batteryPrices: Record<string, number>
}

function Feature({ ok, children }: { ok: boolean; children: string }) {
    return (
        <li className={`flex items-start gap-2 text-xs ${ok ? "text-gray-600" : "text-gray-400"}`}>
            {ok
                ? <Check size={14} className="mt-px shrink-0 text-emerald-600" />
                : <X size={14} className="mt-px shrink-0 text-red-500" />}
            <span>{!ok && <span className="sr-only">No incluye: </span>}{children}</span>
        </li>
    );
}

/* Foto + indicador de capacidad que se rellena según la batería elegida */
function BatteryVisual({ title }: { title: string }) {
    const info = batteryInfo(title);
    return (
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-gray-100">
            <img src="/step-battery.avif" alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-x-4 bottom-4 rounded-2xl bg-white/95 p-4 shadow-card-hover ring-1 ring-black/5">
                <div className="flex items-baseline justify-between gap-3">
                    <p className="text-xs font-medium text-gray-500">Capacidad máxima garantizada</p>
                    <p key={title} className="text-sm font-bold tabular-nums text-gray-900">{info.capacityLabel}</p>
                </div>
                {/* Pila: el relleno se anima entre 85 % y 100 % */}
                <div className="mt-3 flex items-center gap-1" aria-hidden="true">
                    <div className="relative h-9 flex-1 rounded-lg border-2 border-gray-900 p-1">
                        <div
                            className="h-full rounded-[4px] bg-brand transition-[width] duration-500 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)]"
                            style={{ width: `${info.capacity}%` }}
                        />
                        {/* Marca del mínimo garantizado */}
                        <span className="absolute inset-y-1 w-px bg-gray-900/30" style={{ left: "85%" }} />
                    </div>
                    <span className="h-3.5 w-1.5 rounded-r-sm bg-gray-900" />
                </div>
                <p key={`${title}-txt`} className="mt-2.5 text-sm font-semibold text-gray-900">
                    {info.isNew ? "Batería a estrenar, como recién salida de fábrica" : "Batería revisada y certificada para el día a día"}
                </p>
            </div>
        </div>
    );
}

export default function BatteryOptions({ batteryOptionsList, selectedBattery, setSelectedBattery, batteryPrices }: BatteryOptionsProps) {
    const visual = <BatteryVisual title={selectedBattery.title} />;

    return (
        <ConfigStep
            id="battery-options"
            step={2}
            title="Selecciona la batería"
            visual={visual}
            hideVisualOnMobile
            next={{ id: "storage-options", label: "Continuar con el almacenamiento" }}
        >
            <p className="text-sm text-gray-500">
                Todas las baterías se prueban antes del envío. Elige la nueva si usas mucho el dispositivo o quieres la máxima autonomía.
            </p>

            <div role="radiogroup" aria-label="Batería" className="grid gap-2 sm:grid-cols-2">
                {batteryOptionsList.map((battery) => {
                    const info = batteryInfo(battery.title);
                    const selected = selectedBattery.title === battery.title;
                    const extra = batteryPrices[battery.title];
                    const Icon = info.isNew ? BatteryFull : BatteryMedium;
                    return (
                        <ChoiceCard
                            key={battery.title}
                            selected={selected}
                            onSelect={() => setSelectedBattery(battery)}
                            className="flex flex-col gap-3"
                        >
                            <span className="flex items-start gap-3">
                                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-colors duration-300 ${selected ? "bg-gray-900 text-brand" : "bg-gray-100 text-gray-700"}`}>
                                    <Icon size={20} />
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className={`block ${choiceTitle}`}>{battery.title}</span>
                                    <span className="block text-xs text-gray-500">{battery.description}</span>
                                </span>
                                <PriceTag extra={extra} base="Incluida" />
                            </span>
                            <ul className="space-y-1.5 border-t border-gray-900/5 pt-3">
                                <Feature ok>{`Capacidad ${info.capacityLabel}`}</Feature>
                                <Feature ok>Probada y revisada por expertos</Feature>
                                <Feature ok={info.isNew}>Batería a estrenar</Feature>
                            </ul>
                        </ChoiceCard>
                    );
                })}
            </div>

            {/* En móvil el indicador va justo debajo de las opciones */}
            <div className="md:hidden">{visual}</div>
        </ConfigStep>
    );
}
