import React from "react";
import BatteryIcon from "../icons/checkpoints/Battery";
import ButtonsIcon from "../icons/checkpoints/Buttons";
import CameraIcon from "../icons/checkpoints/Camera";
import DataIcon from "../icons/checkpoints/Data";
import LocationIcon from "../icons/checkpoints/Location";
import MemmoryCardsIcon from "../icons/checkpoints/Memmory";
import UnlockIcon from "../icons/checkpoints/Unlocks";

interface CheckpointItemType {
    icon: React.ElementType
    name: string
}

const checkpointsList: CheckpointItemType[] = [
    { icon: ButtonsIcon, name: 'Botones' },
    { icon: MemmoryCardsIcon, name: 'Lector de SIM y tarjeta' },
    { icon: DataIcon, name: 'Eliminación de datos' },
    { icon: BatteryIcon, name: 'Cargadores y cables' },
    { icon: UnlockIcon, name: 'Desbloqueo' },
    { icon: LocationIcon, name: 'GPS y localización' },
    { icon: CameraIcon, name: 'Cámaras' },
]

export default function Checkpoints() {
    return (
        <section className="py-2">
            <div className="mb-6 space-y-1.5 text-center">
                <p className="eyebrow">Calidad verificada</p>
                <h2 className="text-lg font-semibold text-gray-900 md:text-xl">
                    Reacondicionado por profesionales siguiendo 25 puntos de control
                </h2>
            </div>
            <ul className="no-scrollbar -mx-2 flex gap-2 overflow-x-auto px-2 md:grid md:grid-cols-7 md:overflow-visible">
                {checkpointsList.map((item) => (
                    <li key={item.name} className="flex w-28 shrink-0 flex-col items-center gap-2 rounded-xl p-3 text-center text-gray-700 md:w-auto">
                        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white ring-1 ring-gray-200/80 [&_svg]:h-6 [&_svg]:w-6">
                            <item.icon />
                        </span>
                        <span className="text-xs font-medium leading-snug">{item.name}</span>
                    </li>
                ))}
            </ul>
        </section>
    )
}
