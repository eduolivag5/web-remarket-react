import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, Check, Info, X } from "lucide-react";
import { dismissToast, ToastItem, useToasts } from "../../lib/toast";
import { cn } from "../../lib/utils";

const EXIT_MS = 150;

const tones = {
    success: { icon: Check, className: "bg-gray-900 text-white" },
    info: { icon: Info, className: "bg-gray-100 text-gray-900" },
    warning: { icon: AlertCircle, className: "bg-amber-100 text-amber-900" },
};

function ToastCard({ toast }: { toast: ToastItem }) {
    const [leaving, setLeaving] = useState(false);
    const [paused, setPaused] = useState(false);

    const close = useCallback(() => {
        setLeaving(true);
        setTimeout(() => dismissToast(toast.id), EXIT_MS);
    }, [toast.id]);

    // Se cierra solo, salvo mientras el ratón o el foco están encima
    useEffect(() => {
        if (paused) return;
        const timer = setTimeout(close, toast.duration ?? 4500);
        return () => clearTimeout(timer);
    }, [paused, close, toast.duration]);

    const tone = tones[toast.tone ?? "info"];
    const Icon = tone.icon;
    const { action } = toast;
    const actionClass = "btn-primary h-9 shrink-0 rounded-lg px-3.5 py-0 text-xs";

    return (
        <li
            onPointerEnter={() => setPaused(true)}
            onPointerLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
            className={cn(
                "pointer-events-auto flex w-full items-center gap-3 rounded-2xl border border-gray-200 bg-white p-3 pr-2 shadow-card-hover",
                leaving
                    ? "animate-out fade-out-0 zoom-out-95 duration-300 fill-mode-forwards"
                    : "animate-in fade-in-0 slide-in-from-top-2 duration-300 md:slide-in-from-top-0 md:slide-in-from-bottom-2",
            )}
        >
            {toast.image ? (
                <span className="relative shrink-0">
                    <img src={toast.image} alt="" width={56} height={56} className="h-14 w-14 rounded-xl bg-gray-50 object-contain p-1" />
                    <span className={cn("absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full ring-2 ring-white", tone.className)}>
                        <Icon size={12} strokeWidth={3} />
                    </span>
                </span>
            ) : (
                <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-full", tone.className)}>
                    <Icon size={17} strokeWidth={2.5} />
                </span>
            )}

            <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-gray-900">{toast.title}</p>
                {toast.description && <p className="truncate text-xs text-gray-500">{toast.description}</p>}
            </div>

            {action && (action.to ? (
                <Link to={action.to} onClick={() => { action.onClick?.(); close(); }} className={actionClass}>
                    {action.label}
                </Link>
            ) : (
                <button type="button" onClick={() => { action.onClick?.(); close(); }} className={actionClass}>
                    {action.label}
                </button>
            ))}

            <button
                type="button"
                onClick={close}
                aria-label="Cerrar aviso"
                className="flex h-8 w-8 shrink-0 items-center justify-center self-start rounded-lg text-gray-400 transition-colors duration-300 hover:bg-gray-100 hover:text-gray-700"
            >
                <X size={16} />
            </button>
        </li>
    );
}

/*
 * Móvil: arriba, a lo ancho (abajo están la navegación y las barras de compra).
 * Escritorio: abajo a la derecha.
 */
export default function Toaster() {
    const toasts = useToasts();
    return (
        <ol
            aria-live="polite"
            aria-label="Avisos"
            className="pointer-events-none fixed inset-x-3 top-3 z-[70] flex flex-col-reverse gap-2 md:inset-x-auto md:bottom-6 md:right-6 md:top-auto md:w-[400px] md:flex-col"
        >
            {toasts.map(t => <ToastCard key={t.id} toast={t} />)}
        </ol>
    );
}
