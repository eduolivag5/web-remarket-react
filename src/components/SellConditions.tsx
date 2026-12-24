import { sellConditions } from '../data'

export default function SellConditions() {
    return (
        <ul className="grid grid-cols-2 gap-4 border-y border-gray-200/80 py-5 md:grid-cols-4 md:gap-6">
            {sellConditions.map((cond) => (
                <li key={cond.text} className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                        <cond.icon size={18} />
                    </span>
                    <span className="text-xs font-medium leading-snug text-gray-700 md:text-sm">{cond.text}</span>
                </li>
            ))}
        </ul>
    )
}
