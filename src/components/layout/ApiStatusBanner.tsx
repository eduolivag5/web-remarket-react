import { useCallback, useEffect } from "react";
import { useIsFetching, useQueryClient } from "@tanstack/react-query";
import { RefreshCw, WifiOff } from "lucide-react";
import { useApiDown } from "../../lib/apiStatus";
import { cn } from "../../lib/utils";

const AUTO_RETRY_MS = 30_000;

/*
 * Aviso cuando la API no responde (servidor caído, 504, sin conexión).
 * Sin él, los listados se quedaban con los esqueletos de carga sin ninguna explicación.
 * Reintenta solo cada 30 s y al recuperar la conexión; desaparece en cuanto una consulta funciona.
 */
export default function ApiStatusBanner() {
    const down = useApiDown();
    const queryClient = useQueryClient();
    const fetching = useIsFetching() > 0;

    const retry = useCallback(() => {
        queryClient.refetchQueries({ predicate: q => q.state.status === "error" });
    }, [queryClient]);

    useEffect(() => {
        if (!down) return;
        const timer = setInterval(retry, AUTO_RETRY_MS);
        window.addEventListener("online", retry);
        return () => {
            clearInterval(timer);
            window.removeEventListener("online", retry);
        };
    }, [down, retry]);

    if (!down) return null;

    return (
        <div role="status" className="mb-6 flex flex-col gap-3 rounded-2xl bg-amber-50 p-4 text-amber-900 ring-1 ring-inset ring-amber-200 sm:flex-row sm:items-center md:mb-8">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100">
                <WifiOff size={19} aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
                <p className="font-semibold">No podemos conectar con el catálogo ahora mismo</p>
                <p className="text-sm text-amber-800">
                    Suele ser algo puntual y lo reintentamos solos. Tu cesta, tus favoritos y tu cuenta siguen funcionando.
                </p>
            </div>
            <button
                type="button"
                onClick={retry}
                disabled={fetching}
                className="btn shrink-0 bg-amber-900 px-4 py-2.5 text-sm text-white hover:bg-amber-950 disabled:opacity-70"
            >
                <RefreshCw size={15} className={cn(fetching && "animate-spin")} aria-hidden="true" />
                {fetching ? "Reintentando…" : "Reintentar"}
            </button>
        </div>
    );
}
