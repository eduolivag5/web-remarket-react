import { useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { categoryQuery } from '../api/queries';
import WhyToBuy from '../components/WhyToBuy';
import SellConditions from '../components/SellConditions';
import { Crumb } from '../components/PageHeader';
import ResponsiveBanner from '../components/ResponsiveBanner';
import ProductBrowser from '../components/catalog/ProductBrowser';
import CategoryHero from '../components/catalog/CategoryHero';
import BuyingGuide from '../components/BuyingGuide';

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export default function ProductsTags() {
    const { id, tags } = useParams();

    // Solo para las migas de pan; normalmente ya está en caché
    const { data: categoryInfo } = useQuery(categoryQuery(id));

    const label = tags ? capitalize(tags) : "Productos";

    useEffect(() => {
        document.title = `${label} reacondicionados | ReMarket`;
    }, [label]);

    // Categoría y etiqueta fijas; el resto de filtros los elige el usuario
    const fixed = useMemo(() => ({ category: id, tags }), [id, tags]);

    const crumbs: Crumb[] = [{ label: "Inicio", to: "/" }];
    if (id) crumbs.push({ label: categoryInfo?.name ?? "Categoría", to: `/category/${id}` });
    crumbs.push({ label });

    return (
        <div className="space-y-12 md:space-y-16">
            <div className="space-y-4">
                <CategoryHero
                    crumbs={crumbs}
                    title={`${label} reacondicionados`}
                    description={
                        <>
                            Los {tags || 'dispositivos'} reacondicionados son más baratos y fáciles de comprar: vienen con
                            2 años de garantía, 30 días de prueba, opción de pago a plazos y los recibes en menos de 3 días.
                        </>
                    }
                />
                <SellConditions />
            </div>

            <ProductBrowser key={`${id}-${tags}`} fixed={fixed} showCategoryFilter={!id} />

            <ResponsiveBanner
                to="/end-fast-tech"
                alt="Mes de la Tierra: tecnología reacondicionada"
                mobile={{ src: "/EarthMonth_PLP_Banners_CardDesktop_ES.jpg", width: 524, height: 716 }}
                desktop={{ src: "/EarthMonth_PLP_Banners_Desktop_ES.jpg", width: 1700, height: 440 }}
            />

            <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_420px]">
                <WhyToBuy />
                <BuyingGuide categoryName={categoryInfo?.name} />
            </div>
        </div>
    );
}
