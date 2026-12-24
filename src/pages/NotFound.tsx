import { Link } from "react-router-dom";
import { ArrowRight, Heart, Home, Laptop, LayoutGrid, Smartphone, Tablet } from "lucide-react";
import { CATEGORIES } from "../lib/product";
import { usePageTitle } from "../lib/usePageTitle";

const categoryIcons: Record<number, typeof Smartphone> = { 1: Smartphone, 2: Tablet, 4: Laptop };

interface NotFoundProps {
    title?: string;
    description?: string;
}

/*
 * Página 404: rutas que no existen y productos o categorías que no se encuentran.
 * Contenido libre (sin tarjeta), con salidas claras hacia el resto de la tienda.
 */
export default function NotFound({
    title = "Esta página no existe",
    description = "Puede que el enlace esté mal escrito o que la página se haya movido. Te dejamos algunos caminos para seguir.",
}: NotFoundProps) {
    usePageTitle("Página no encontrada");

    return (
        <section className="relative mx-auto flex min-h-[60svh] max-w-2xl flex-col items-center justify-center py-10 text-center">
            <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-0 h-72 w-72 -translate-x-1/2 bg-[radial-gradient(closest-side,theme(colors.brand.DEFAULT/70%),transparent)]" />

            <p className="relative font-dm-serif text-[6.5rem] leading-none tracking-tight text-gray-900 md:text-[9rem]" aria-hidden="true">
                4<span className="highlight">0</span>4
            </p>

            <h1 className="relative mt-6 text-2xl font-bold tracking-tight text-gray-900 md:text-3xl">{title}</h1>
            <p className="relative mt-3 max-w-md text-gray-500">{description}</p>

            <div className="relative mt-8 flex flex-wrap justify-center gap-2">
                <Link to="/" className="btn-primary px-5 py-3">
                    <Home size={16} /> Volver al inicio
                </Link>
                <Link to="/catalog" className="btn-secondary px-5 py-3">
                    <LayoutGrid size={16} /> Ver catálogo
                </Link>
            </div>

            <div className="relative mt-12 w-full border-t border-gray-200/80 pt-8">
                <p className="text-sm font-semibold text-gray-900">O explora por categoría</p>
                <ul className="mt-4 flex flex-wrap justify-center gap-2">
                    {CATEGORIES.map(({ id, name }) => {
                        const Icon = categoryIcons[id] ?? Smartphone;
                        return (
                            <li key={id}>
                                <Link
                                    to={`/category/${id}`}
                                    className="group inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition-colors duration-300 hover:border-gray-900 hover:text-gray-900"
                                >
                                    <Icon size={15} /> {name}
                                    <ArrowRight size={14} className="text-gray-300 transition-colors duration-300 group-hover:text-gray-900" />
                                </Link>
                            </li>
                        );
                    })}
                    <li>
                        <Link
                            to="/profile#favoritos"
                            className="group inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition-colors duration-300 hover:border-gray-900 hover:text-gray-900"
                        >
                            <Heart size={15} /> Mis favoritos
                        </Link>
                    </li>
                </ul>
            </div>
        </section>
    );
}
