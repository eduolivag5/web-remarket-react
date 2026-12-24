import { Component, ErrorInfo, ReactNode } from "react";
import { Link } from "react-router-dom";
import { Home, RefreshCw, TriangleAlert } from "lucide-react";
import { isChunkLoadError, reloadOnceForNewVersion } from "../../lib/chunkReload";

interface Props {
    /* Al cambiar (p. ej. la ruta), se descarta el error y se vuelve a intentar pintar */
    resetKey: string;
    children: ReactNode;
}

interface State {
    error: Error | null;
    reloading: boolean;
}

/*
 * Si una página falla al pintarse, React desmontaría toda la aplicación (pantalla en blanco).
 * Esto lo limita al contenido: cabecera y pie siguen visibles y se ofrece reintentar o volver al inicio.
 * Si el fallo es por un despliegue nuevo (falta un archivo JS), se recarga la página automáticamente.
 */
export default class ErrorBoundary extends Component<Props, State> {
    state: State = { error: null, reloading: false };

    static getDerivedStateFromError(error: Error): Partial<State> {
        return { error };
    }

    componentDidCatch(error: Error, info: ErrorInfo) {
        if (isChunkLoadError(error) && reloadOnceForNewVersion()) {
            this.setState({ reloading: true });
            return;
        }
        console.error("Error al pintar la página:", error, info.componentStack);
    }

    componentDidUpdate(prev: Props) {
        if (prev.resetKey !== this.props.resetKey && this.state.error) {
            this.setState({ error: null, reloading: false });
        }
    }

    retry = () => this.setState({ error: null, reloading: false });

    render() {
        const { error, reloading } = this.state;
        if (!error) return this.props.children;

        if (reloading) {
            return (
                <div className="flex min-h-[60svh] flex-col items-center justify-center gap-3 text-center" role="status">
                    <RefreshCw size={22} className="animate-spin text-gray-400" aria-hidden="true" />
                    <p className="text-sm text-gray-500">Hay una versión nueva de ReMarket. Actualizando…</p>
                </div>
            );
        }

        const chunk = isChunkLoadError(error);

        return (
            <section role="alert" className="mx-auto flex min-h-[60svh] max-w-lg flex-col items-center justify-center py-10 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-900">
                    <TriangleAlert size={26} aria-hidden="true" />
                </span>
                <h1 className="mt-6 text-2xl font-bold tracking-tight text-gray-900 md:text-3xl">
                    {chunk ? "No hemos podido cargar esta página" : "Algo ha fallado al mostrar esta página"}
                </h1>
                <p className="mt-3 text-gray-500">
                    {chunk
                        ? "Puede que se haya perdido la conexión o que haya una versión nueva de la web. Recarga para intentarlo de nuevo."
                        : "Ha sido un error nuestro, no tuyo. Tu cesta, tus favoritos y tus datos siguen guardados."}
                </p>
                <div className="mt-8 flex flex-wrap justify-center gap-2">
                    <button type="button" onClick={chunk ? () => window.location.reload() : this.retry} className="btn-primary px-5 py-3">
                        <RefreshCw size={16} /> {chunk ? "Recargar la página" : "Reintentar"}
                    </button>
                    <Link to="/" onClick={this.retry} className="btn-secondary px-5 py-3">
                        <Home size={16} /> Volver al inicio
                    </Link>
                </div>
            </section>
        );
    }
}
