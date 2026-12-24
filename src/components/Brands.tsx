import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { brandsQuery } from '../api/queries'
import SectionHeader from './SectionHeader'

interface BrandsProps {
    categoryId?: string
    categoryName?: string
    isLoadingCategory: boolean
}

export default function Brands({ categoryId, categoryName, isLoadingCategory }: BrandsProps) {
    // Usa el id de la URL directamente: no espera a que cargue la info de la categoría
    const { data: brandsList, isPending, isError } = useQuery(brandsQuery(categoryId));

    const loading = isPending || isError;

    if (!loading && (!brandsList || brandsList.length === 0)) return null;

    return (
        <section>
            <SectionHeader
                title={isLoadingCategory || !categoryName ? "Compra por marca" : `${categoryName} por marca`}
            />
            <div className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:px-0 lg:grid-cols-4">
                {loading
                    ? Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} className="card w-[70%] shrink-0 snap-start overflow-hidden sm:w-auto" aria-hidden="true">
                            <div className="aspect-video animate-pulse bg-gray-100" />
                            <div className="p-4"><div className="h-4 w-20 animate-pulse rounded bg-gray-100" /></div>
                        </div>
                    ))
                    : brandsList!.map((brand) => (
                        <Link
                            key={brand.id}
                            to={`/category/${categoryId}/${brand.marca.toLowerCase()}`}
                            className="card-interactive group w-[70%] shrink-0 snap-start overflow-hidden sm:w-auto"
                        >
                            <div className="aspect-video overflow-hidden bg-gray-100">
                                <img
                                    src={brand.imgHeader}
                                    alt={brand.marca}
                                    loading="lazy"
                                    decoding="async"
                                    className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                                />
                            </div>
                            <p className="p-4 font-semibold text-gray-900">{brand.marca}</p>
                        </Link>
                    ))}
            </div>
        </section>
    );
}
