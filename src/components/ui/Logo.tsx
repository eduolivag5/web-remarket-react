import { cn } from "../../lib/utils";

/** Símbolo de ReMarket: flecha de renovación lima sobre cuadrado oscuro. */
export function LogoMark({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 32 32" className={cn("h-8 w-8 shrink-0", className)} aria-hidden="true">
            <rect width="32" height="32" rx="8" fill="#111827" />
            <path d="M22.14 11.7A7.5 7.5 0 1 0 22.14 20.3" fill="none" stroke="#e3f77e" strokeWidth="3" strokeLinecap="round" />
            <path d="M23.86 17.84 24.27 21.79 20.01 18.81Z" fill="#e3f77e" stroke="#e3f77e" strokeWidth="1.2" strokeLinejoin="round" />
            <circle cx="16" cy="16" r="2.4" fill="#e3f77e" />
        </svg>
    );
}

/** Logo completo: símbolo + nombre en texto HTML (usa la fuente DM Sans de la web). */
export default function Logo({ className, markClassName }: { className?: string; markClassName?: string }) {
    return (
        <span className={cn("inline-flex items-center gap-2 text-xl font-bold tracking-tight text-gray-900", className)}>
            <LogoMark className={markClassName} />
            <span className="leading-none">
                Re<span className="font-semibold">Market</span>
            </span>
        </span>
    );
}
