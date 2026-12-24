import { useState, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight, PackageSearch } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Product } from "../types";
import ProductItem from './ProductItem';
import { ProductSkeleton } from './ui/ProductSkeleton';

const PRODUCTS_PER_PAGE = 12;

interface ProductsGridProps {
    productsList: Product[] | undefined;
    isLoading: boolean;
    /* Muestra el contador de productos encima (el catálogo lo pone en su barra) */
    showCount?: boolean;
    /* Si se pasa, el estado vacío ofrece limpiar filtros */
    onReset?: () => void;
}

/* Números de página a mostrar: 1 … 4 5 6 … 10 */
function getPageItems(current: number, total: number): (number | "…")[] {
    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
    const pages = new Set([1, total, current - 1, current, current + 1]);
    const sorted = [...pages].filter(p => p >= 1 && p <= total).sort((a, b) => a - b);
    const items: (number | "…")[] = [];
    sorted.forEach((p, i) => {
        if (i > 0 && p - sorted[i - 1] > 1) items.push("…");
        items.push(p);
    });
    return items;
}

export default function ProductsGrid({ productsList, isLoading, showCount = true, onReset }: ProductsGridProps) {
    const [currentPage, setCurrentPage] = useState(1);
    const gridRef = useRef<HTMLElement>(null);

    // Nueva búsqueda -> volver a la primera página
    useEffect(() => {
        setCurrentPage(1);
    }, [productsList]);

    const list = productsList ?? [];
    const totalPages = Math.ceil(list.length / PRODUCTS_PER_PAGE);
    const paginated = list.slice((currentPage - 1) * PRODUCTS_PER_PAGE, currentPage * PRODUCTS_PER_PAGE);

    const goToPage = (page: number) => {
        setCurrentPage(page);
        // Lleva al inicio del listado, no al de la página
        gridRef.current?.scrollIntoView({ block: "start" });
    };

    return (
        <section ref={gridRef} aria-label="Productos">
            {showCount && <div className="mb-4 flex h-6 items-center">
                {isLoading ? (
                    <div className="h-4 w-24 animate-pulse rounded bg-gray-200/70" />
                ) : (
                    <p className="text-sm text-gray-500">
                        <span className="font-semibold text-gray-900">{list.length}</span> productos
                    </p>
                )}
            </div>}

            {!isLoading && list.length === 0 ? (
                <div className="card flex flex-col items-center gap-3 px-6 py-16 text-center">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-500">
                        <PackageSearch size={22} />
                    </span>
                    <p className="font-semibold text-gray-900">No hay productos con estos filtros</p>
                    <p className="max-w-sm text-sm text-gray-500">Prueba a quitar algún filtro o vuelve más tarde: el catálogo se actualiza a diario.</p>
                    {onReset
                        ? <button onClick={onReset} className="btn-secondary mt-2">Quitar filtros</button>
                        : <Link to="/catalog" className="btn-secondary mt-2">Ver todo el catálogo</Link>}
                </div>
            ) : (
                <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
                    {isLoading
                        ? Array.from({ length: 9 }).map((_, i) => <ProductSkeleton key={i} />)
                        : paginated.map((product) => <ProductItem key={product.id} item={product} />)}
                </div>
            )}

            {!isLoading && totalPages > 1 && (
                <nav className="mt-12 flex flex-col items-center gap-4" aria-label="Paginación">
                    {/* Cuánto se ha visto del listado */}
                    <div className="flex w-full max-w-xs flex-col items-center gap-2">
                        <p className="text-sm text-gray-500">
                            Has visto <span className="font-semibold tabular-nums text-gray-900">{Math.min(currentPage * PRODUCTS_PER_PAGE, list.length)}</span> de{" "}
                            <span className="font-semibold tabular-nums text-gray-900">{list.length}</span> productos
                        </p>
                        <div className="h-1 w-full overflow-hidden rounded-full bg-gray-200" aria-hidden="true">
                            <div
                                className="h-full rounded-full bg-gray-900 transition-[width] duration-500 ease-out"
                                style={{ width: `${(Math.min(currentPage * PRODUCTS_PER_PAGE, list.length) / list.length) * 100}%` }}
                            />
                        </div>
                    </div>

                    {/* Cápsula con anterior · páginas · siguiente */}
                    <div className="flex items-center gap-0.5 rounded-full bg-white p-1 shadow-card ring-1 ring-gray-200/70 sm:gap-1 sm:p-1.5">
                        <button
                            className="flex h-9 items-center gap-1.5 rounded-full px-2.5 text-sm font-semibold text-gray-700 sm:h-10 sm:px-3 transition-colors hover:bg-gray-100 hover:text-gray-900 disabled:pointer-events-none disabled:opacity-35 sm:pr-4"
                            onClick={() => goToPage(currentPage - 1)}
                            disabled={currentPage === 1}
                            aria-label="Página anterior"
                        >
                            <ChevronLeft size={18} /> <span className="hidden sm:inline">Anterior</span>
                        </button>

                        <span className="mx-0.5 h-6 w-px bg-gray-200 sm:mx-1" aria-hidden="true" />

                        {getPageItems(currentPage, totalPages).map((p, i, all) =>
                            p === "…" ? (
                                <span key={`gap-${i}`} className="w-6 text-center text-sm text-gray-400" aria-hidden="true">…</span>
                            ) : (
                                <button
                                    key={p}
                                    onClick={() => goToPage(p)}
                                    aria-label={`Página ${p}`}
                                    aria-current={p === currentPage ? "page" : undefined}
                                    className={`h-9 min-w-9 rounded-full px-2 text-sm tabular-nums transition-colors sm:h-10 sm:min-w-10 ${
                                        // Con muchas páginas, en móvil se ocultan las vecinas de la actual: 1 … 5 … 10
                                        all.length > 5 && p !== currentPage && p !== 1 && p !== totalPages ? "hidden sm:block" : ""
                                    } ${
                                        p === currentPage
                                            ? "bg-brand font-bold text-gray-900"
                                            : "font-medium text-gray-500 hover:bg-gray-100 hover:text-gray-900"
                                    }`}
                                >
                                    {p}
                                </button>
                            )
                        )}

                        <span className="mx-0.5 h-6 w-px bg-gray-200 sm:mx-1" aria-hidden="true" />

                        <button
                            className="flex h-9 items-center gap-1.5 rounded-full bg-gray-900 px-2.5 text-sm font-semibold text-white sm:h-10 sm:px-3 transition-colors hover:bg-gray-700 disabled:pointer-events-none disabled:bg-gray-100 disabled:text-gray-400 sm:pl-4"
                            onClick={() => goToPage(currentPage + 1)}
                            disabled={currentPage === totalPages}
                            aria-label="Página siguiente"
                        >
                            <span className="hidden sm:inline">Siguiente</span> <ChevronRight size={18} />
                        </button>
                    </div>
                </nav>
            )}
        </section>
    );
}
