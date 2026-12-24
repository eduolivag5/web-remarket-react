import { useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { categoryQuery } from '../api/queries';
import { FAQ } from '../components/FAQ';
import Brands from '../components/Brands';
import SellConditions from '../components/SellConditions';
import ProductBrowser from '../components/catalog/ProductBrowser';
import CategoryHero from '../components/catalog/CategoryHero';
import BuyingGuide from '../components/BuyingGuide';

export default function CategoryDetails() {
    const { id } = useParams();

    // La categoría (título) y los productos/marcas salen en paralelo
    const { data: categoryInfo, isPending: cPending, isError: cError } = useQuery(categoryQuery(id));

    useEffect(() => {
        if (categoryInfo) document.title = `${categoryInfo.name} reacondicionados | ReMarket`;
    }, [categoryInfo]);

    // Memo: el objeto debe ser estable para no recalcular los filtros en cada render
    const fixed = useMemo(() => ({ category: id }), [id]);
    const categoryName = categoryInfo?.name;

    return (
        <div className="space-y-12 md:space-y-16">
            <div className="space-y-4">
                <CategoryHero
                    crumbs={[{ label: "Inicio", to: "/" }, { label: categoryName ?? "…" }]}
                    title={categoryName ? `${categoryName} reacondicionados` : undefined}
                    isLoading={cPending}
                    description="Revisados por profesionales, con 24 meses de garantía y hasta un 70% más baratos que nuevos."
                />
                <SellConditions />
            </div>

            <Brands categoryId={id} categoryName={categoryName} isLoadingCategory={cPending || cError} />

            <ProductBrowser key={id} fixed={fixed} showCategoryFilter={false} />

            <div className="grid gap-6 lg:grid-cols-2">
                <BuyingGuide categoryName={categoryName} />
                <FAQ />
            </div>
        </div>
    );
}
