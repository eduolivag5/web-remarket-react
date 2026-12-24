import { Dispatch, SetStateAction, useMemo } from "react";
import { AppWindow, Image, Video } from "lucide-react";
import { formatStorage } from "../../lib/product";
import { ChoiceCard, ConfigStep, PriceTag, SegmentMeter, choiceTitle } from "./ConfigStep";
import { storageEstimates, usageHint } from "./configOptions";

interface StorageOptionsProps {
    storageOptionsList: number[]
    selectedStorage: number
    setSelectedStorage: Dispatch<SetStateAction<number>>
    storagePrices: Record<number, number>
}

function estimates(gb: number) {
    const e = storageEstimates(gb);
    return [
        { icon: Image, value: e.photos, label: "fotos" },
        { icon: Video, value: e.videoHours, label: "h de vídeo 4K" },
        { icon: AppWindow, value: e.apps, label: "apps" },
    ];
}

function StorageVisual({ storage, level, total }: { storage: number; level: number; total: number }) {
    return (
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-gray-100">
            <img src="/step-storage.avif" alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-x-4 bottom-4 rounded-2xl bg-white/95 p-4 shadow-card-hover ring-1 ring-black/5">
                <div className="flex items-baseline justify-between gap-3">
                    <p className="text-xs font-medium text-gray-500">Con {formatStorage(storage)} caben aprox.</p>
                    <p className="text-sm font-bold text-gray-900">{formatStorage(storage)}</p>
                </div>
                <div key={storage} className="mt-3 grid grid-cols-3 gap-2">
                    {estimates(storage).map(({ icon: Icon, value, label }) => (
                        <div key={label} className="rounded-xl bg-gray-50 px-2.5 py-2">
                            <Icon size={16} className="text-gray-500" />
                            <p className="mt-1 text-base font-bold tabular-nums leading-tight text-gray-900">{value}</p>
                            <p className="text-[11px] leading-tight text-gray-500">{label}</p>
                        </div>
                    ))}
                </div>
                <div className="mt-3">
                    <SegmentMeter level={level} total={total} />
                </div>
                <p className="mt-2 text-[11px] text-gray-400">Estimación orientativa: depende del uso y del sistema.</p>
            </div>
        </div>
    );
}

export default function StorageOptions({ storageOptionsList, selectedStorage, setSelectedStorage, storagePrices }: StorageOptionsProps) {
    const sorted = useMemo(() => [...storageOptionsList].sort((a, b) => a - b), [storageOptionsList]);
    const level = (gb: number) => sorted.indexOf(gb) + 1;
    const visual = <StorageVisual storage={selectedStorage} level={level(selectedStorage)} total={sorted.length} />;

    return (
        <ConfigStep
            id="storage-options"
            step={3}
            title="Selecciona el almacenamiento"
            visual={visual}
            hideVisualOnMobile
            next={{ id: "colors-options", label: "Continuar con el color" }}
        >
            <p className="text-sm text-gray-500">
                ¿Cuánto espacio necesitas? Mira a la izquierda lo que cabe aproximadamente en cada opción.
            </p>

            <div role="radiogroup" aria-label="Almacenamiento" className="grid gap-2 sm:grid-cols-2">
                {sorted.map((storage) => {
                    const extra = storagePrices[storage];
                    return (
                        <ChoiceCard
                            key={storage}
                            selected={selectedStorage === storage}
                            onSelect={() => setSelectedStorage(storage)}
                            className="flex flex-col gap-2.5"
                        >
                            <span className="flex items-center justify-between gap-2">
                                <span className={choiceTitle}>{formatStorage(storage)}</span>
                                <PriceTag extra={extra} />
                            </span>
                            <SegmentMeter level={level(storage)} total={sorted.length} />
                            <span className="text-xs text-gray-500">{usageHint(storage)}</span>
                        </ChoiceCard>
                    );
                })}
            </div>

            <div className="md:hidden">{visual}</div>
        </ConfigStep>
    );
}
