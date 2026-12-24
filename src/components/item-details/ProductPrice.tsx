import { useMemo } from 'react';
import FavoriteButton from '../FavoriteButton';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { InfoItem } from '../InfoItem';
import ShippingIcon from '../../icons/Shipping';
import GarantiaIcon from '../../icons/Garantia';
import VerificationIcon from '../../icons/Verification';
import { Product } from '../../types';
import { formatPrice } from '../../lib/utils';

const dateOptions: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' };

export default function ProductPrice({ item }: { item: Product }) {
    // Antes se usaba item.prices.sort(), que modificaba los datos de la caché de React Query
    const { lowPrice, highPrice } = useMemo(() => {
        const values = item.prices.map(p => p.price);
        return { lowPrice: Math.min(...values), highPrice: Math.max(...values) };
    }, [item.prices]);

    const savings = highPrice - lowPrice;

    const today = new Date();
    const inTwoDays = new Date(today);
    inTwoDays.setDate(today.getDate() + 2);

    const scrollToBuy = () => document.getElementById("buy")?.scrollIntoView({ behavior: "smooth" });

    // Elegir un estado aquí lo preselecciona en el configurador (vía ?estado=) y baja hasta él
    const [params, setParams] = useSearchParams();
    const activeStatus = params.get("estado")?.toLowerCase();
    const pickStatus = (status: string) => {
        setParams(prev => {
            const next = new URLSearchParams(prev);
            next.set("estado", status);
            return next;
        }, { replace: true, preventScrollReset: true });
        document.getElementById("product-status")?.scrollIntoView({ behavior: "smooth" });
    };

    return (
        <div className="space-y-6">
            <div className="space-y-3">
                <span className="badge-brand">
                    <img src="/butterfly.svg" className="h-3.5 w-3.5" alt="" />
                    Más sostenible que nuevo
                </span>
                <h1 className="text-2xl font-bold leading-tight tracking-tight text-gray-900 md:text-3xl">{item.name}</h1>
            </div>

            <div className="card space-y-5 p-5 md:p-6">
                <div className="space-y-1">
                    <p className="text-sm text-gray-500">Desde</p>
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <span className="text-3xl font-bold tabular-nums text-gray-900">{formatPrice(lowPrice)}</span>
                        {savings > 0 && (
                            <>
                                <span className="text-sm tabular-nums text-gray-400 line-through">{formatPrice(highPrice)} nuevo</span>
                                <span className="badge-discount">Ahorra {formatPrice(savings)}</span>
                            </>
                        )}
                    </div>
                    <p className="text-xs text-gray-400">IVA incluido</p>
                </div>

                {/* Precio por estado: de un vistazo, sin bajar al configurador */}
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {[...item.prices].sort((a, b) => a.price - b.price).map((p) => (
                        <button
                            key={p.status}
                            onClick={() => pickStatus(p.status)}
                            aria-pressed={activeStatus === p.status.toLowerCase()}
                            className={`rounded-xl border px-3 py-2.5 text-left transition-colors duration-300 ${
                                activeStatus === p.status.toLowerCase()
                                    ? "border-gray-900 bg-brand-soft"
                                    : "border-gray-200 hover:border-gray-900"
                            }`}
                        >
                            <span className="block text-xs text-gray-500">{p.status}</span>
                            <span className="block font-semibold tabular-nums text-gray-900">{formatPrice(p.price)}</span>
                        </button>
                    ))}
                </div>

                <div className="flex gap-2">
                    <button onClick={scrollToBuy} className="btn-primary flex-1 py-3.5 text-base">
                        Elegir configuración
                    </button>
                    <FavoriteButton product={item} variant="large" />
                </div>
            </div>

            <div className="space-y-4">
                <InfoItem
                    Icon={ShippingIcon}
                    title="Envío gratuito"
                    subtitle={`Recíbelo entre el ${today.toLocaleDateString('es-ES', dateOptions)} y el ${inTwoDays.toLocaleDateString('es-ES', dateOptions)}.`}
                />
                <InfoItem Icon={GarantiaIcon} title="30 días de prueba" subtitle="24 meses de garantía comercial" />
                <InfoItem Icon={VerificationIcon} title="Reacondicionado por expertos" subtitle="Más de 25 puntos de control" />
                <Link to="/garantia" className="inline-flex items-center gap-1 text-sm font-semibold text-gray-900 transition-colors duration-300 hover:text-gray-600">
                    Cómo funcionan la garantía y las devoluciones <ArrowRight size={14} />
                </Link>
            </div>
        </div>
    )
}
