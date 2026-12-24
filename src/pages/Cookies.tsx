import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Cookie, Trash2 } from "lucide-react";
import InfoPage, { DemoNotice, InfoSection, TocItem } from "../components/info/InfoPage";
import { clearAccountData } from "../lib/account";
import { toast } from "../lib/toast";
import { usePageTitle } from "../lib/usePageTitle";

const toc: TocItem[] = [
    { id: "sin-cookies", label: "No usamos cookies" },
    { id: "almacenamiento", label: "Qué guardamos" },
    { id: "terceros", label: "Servicios de terceros" },
    { id: "gestionar", label: "Cómo borrarlo" },
];

const storageKeys = [
    { key: "remarket:cart:v1", name: "Cesta", purpose: "Los productos que añades a la cesta" },
    { key: "remarket:profile:v1", name: "Perfil", purpose: "Nombre, correo y teléfono de Mi cuenta" },
    { key: "remarket:orders:v1", name: "Pedidos", purpose: "Los pedidos de demostración que finalizas" },
    { key: "remarket:favorites:v1", name: "Favoritos", purpose: "Tu lista de deseos" },
    { key: "remarket:recent:v1", name: "Vistos recientemente", purpose: "Los últimos productos que has abierto" },
    { key: "remarket:valuations:v1", name: "Tasaciones", purpose: "Las ofertas guardadas de «Vende tu móvil»" },
    { key: "remarket:searches:v1", name: "Búsquedas recientes", purpose: "Tus últimas búsquedas, para sugerírtelas" },
];

/* Tamaño aproximado de lo guardado en cada clave (null si no hay nada) */
function readSizes() {
    return Object.fromEntries(storageKeys.map(({ key }) => {
        try {
            const raw = localStorage.getItem(key);
            return [key, raw ? new Blob([raw]).size : null];
        } catch {
            return [key, null];
        }
    })) as Record<string, number | null>;
}

const formatSize = (bytes: number) => (bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`);

export default function Cookies() {
    usePageTitle("Política de cookies");
    const [sizes, setSizes] = useState(readSizes);

    // Se actualiza si cambian los datos desde otra pestaña
    useEffect(() => {
        const onStorage = () => setSizes(readSizes());
        window.addEventListener("storage", onStorage);
        return () => window.removeEventListener("storage", onStorage);
    }, []);

    const stored = Object.values(sizes).filter(v => v !== null).length;

    const eraseAll = () => {
        clearAccountData();
        setSizes(readSizes());
        toast({ title: "Datos borrados", description: "Se ha eliminado todo lo que ReMarket guardaba en este navegador." });
    };

    return (
        <InfoPage
            crumb="Política de cookies"
            title={<>Sin cookies, <span className="highlight">sin banners</span></>}
            description="ReMarket no usa cookies propias, de analítica ni de publicidad. Por eso no te pedimos que aceptes nada al entrar."
            toc={toc}
        >
            <InfoSection id="sin-cookies" title="No usamos cookies">
                <p className="flex items-start gap-3">
                    <Cookie size={20} className="mt-0.5 shrink-0 text-gray-400" aria-hidden="true" />
                    <span>
                        Las cookies son pequeños archivos que las webs guardan en tu navegador, a menudo para seguirte entre
                        sitios. ReMarket <b>no crea ninguna cookie</b> ni incluye herramientas de analítica o publicidad.
                    </span>
                </p>
            </InfoSection>

            <InfoSection id="almacenamiento" title="Qué guardamos en tu navegador">
                <p>
                    Para que la tienda funcione sin cuenta, usamos el almacenamiento local del navegador (localStorage).
                    Solo se guarda lo que tú generas y nunca sale de tu dispositivo. Esto es lo que hay ahora mismo:
                </p>
                <div className="card overflow-x-auto">
                    <table className="w-full min-w-[520px] text-left text-sm">
                        <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                            <tr>
                                <th scope="col" className="px-4 py-3 font-semibold">Dato</th>
                                <th scope="col" className="px-4 py-3 font-semibold">Para qué</th>
                                <th scope="col" className="px-4 py-3 text-right font-semibold">En este navegador</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {storageKeys.map(({ key, name, purpose }) => (
                                <tr key={key}>
                                    <th scope="row" className="px-4 py-3">
                                        <span className="block font-semibold text-gray-900">{name}</span>
                                        <code className="text-[11px] font-normal text-gray-400">{key}</code>
                                    </th>
                                    <td className="px-4 py-3">{purpose}</td>
                                    <td className="px-4 py-3 text-right">
                                        {sizes[key] !== null
                                            ? <span className="badge bg-emerald-50 tabular-nums text-emerald-800">{formatSize(sizes[key]!)}</span>
                                            : <span className="badge-neutral">Vacío</span>}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </InfoSection>

            <InfoSection id="terceros" title="Servicios de terceros">
                <p>
                    Las imágenes se cargan desde Amazon CloudFront y Contentful, y el catálogo desde la API de ReMarket;
                    ReMarket no les pide guardar cookies. El vídeo de <Link to="/end-fast-tech">Quiénes somos</Link> usa YouTube en modo de
                    privacidad mejorada: no se carga nada de YouTube hasta que pulsas el botón de reproducir.
                </p>
            </InfoSection>

            <InfoSection id="gestionar" title="Cómo borrarlo">
                <p>
                    Puedes borrar todo desde aquí, desde <Link to="/profile">Mi cuenta</Link> o eliminando los datos de
                    navegación de tu navegador.
                </p>
                <button
                    type="button"
                    onClick={eraseAll}
                    disabled={stored === 0}
                    className="btn border border-red-200 bg-white px-5 py-3 text-red-600 hover:bg-red-50 disabled:opacity-40"
                >
                    <Trash2 size={16} /> {stored === 0 ? "No hay datos guardados" : "Borrar todos mis datos de ReMarket"}
                </button>
            </InfoSection>

            <DemoNotice />
        </InfoPage>
    );
}
