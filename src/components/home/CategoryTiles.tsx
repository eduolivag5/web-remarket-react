import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import SectionHeader from "../SectionHeader";
import { productsQuery } from "../../api/queries";
import type { ProductFilters } from "../../api";
import { formatPrice } from "../../lib/utils";
import { ctfImage } from "../../lib/images";

/* Precio real más bajo para ese filtro (1 producto, ordenado por precio) */
function FromPrice({ filters }: { filters: ProductFilters }) {
    const { data } = useQuery(productsQuery({ ...filters, sort: "price_asc", limit: 1 }));
    const min = data?.[0] ? Math.min(...data[0].prices.map(p => p.price)) : undefined;
    return (
        <span className="block truncate text-xs tabular-nums text-gray-500">
            {min !== undefined ? <>Desde <span className="font-semibold text-gray-900">{formatPrice(min)}</span></> : "\u00A0"}
        </span>
    );
}

/*
 * Imágenes de "Los más buscados" servidas desde Contentful (320x180, producto recortado sobre blanco).
 * Las marcas van por categoría en la API: Apple = 1 (móviles), 5 (tablets), 9 (portátiles).
 */
const tiles: { name: string; to: string; filters: ProductFilters; image: string }[] = [
    {
        name: "Chollos",
        to: "/catalog?maxPrice=300&sort=price_desc",
        filters: { maxPrice: 300 },
        image: "xnla23PS5A5OzWEl8cINc/67113bd53f3938c98c4b5c3b616d3f71/Good_Deals_-_Category_Images_-_Desktop_-_2x_160x90.png",
    },
    {
        name: "iPhone",
        to: "/catalog?category=1&brand=1",
        filters: { category: 1, brand: 1 },
        image: "1uQXBjqznE6RexU1vETEMk/cb4beeb62e453040e57f903b0164cc20/iPhone_-_Category_Images_-_Desktop_-_2x_160x90.png",
    },
    {
        name: "Android",
        to: "/catalog?category=1&brand=2,3",
        filters: { category: 1, brand: "2,3" },
        image: "7k4oIJwkyWV1PxLDG7UamQ/7b160a5d02a3c5c55184ace475faf842/Android_-_Category_Images_-_Desktop_-_2x_160x90.png",
    },
    {
        name: "iPad",
        to: "/catalog?category=2&brand=5",
        filters: { category: 2, brand: 5 },
        image: "5p5sqgZHxvP2ZnJqEgzA9v/9700a42e4d2276d13ed545f3ae4b9708/iPad_-_Category_Images_-_Desktop_-_2x_160x90.png",
    },
    {
        name: "MacBook",
        to: "/catalog?category=4&brand=9",
        filters: { category: 4, brand: 9 },
        image: "2RTyBcYZc165NSPAw6cEDm/3776b6d39b30a72d697a248b0f57a03e/MacBook_-_Category_Images_-_Desktop_-_2x_160x90.png",
    },
    {
        name: "Portátiles Windows",
        to: "/catalog?category=4&brand=10",
        filters: { category: 4, brand: 10 },
        image: "14VUZbqeEjqmh1wnjLBnHn/d000837a2caab001eefc2db3f8d98c0f/Windows_-_Category_Images_-_Desktop_-_2x_160x90.png",
    },
];

export default function CategoryTiles() {
    return (
        <section>
            <SectionHeader
                title="Los más buscados"
                action={<Link to="/catalog" className="link-arrow">Todo el catálogo <ArrowRight size={16} /></Link>}
            />
            {/*
              * Una sola fila: en escritorio caben las 6; en pantallas estrechas se desliza en horizontal
              * (imán por tarjeta solo en táctil, como los carruseles).
              */}
            <ul className="no-scrollbar -mx-4 flex scroll-px-4 gap-3 overflow-x-auto px-4 py-1 sm:mx-0 sm:scroll-px-0 sm:px-0 lg:grid lg:grid-cols-6 lg:overflow-visible [@media(pointer:coarse)]:snap-x [@media(pointer:coarse)]:snap-mandatory">
                {tiles.map((t) => (
                    <li key={t.name} className="w-[38%] shrink-0 snap-start sm:w-[calc((100%-2.25rem)/4)] lg:w-auto">
                        <Link to={t.to} className="card-interactive group flex h-full flex-col overflow-hidden p-1.5">
                            {/* PNG con transparencia: el fondo se pone lima al pasar el ratón */}
                            <div className="flex aspect-[16/10] items-center justify-center rounded-xl bg-gray-100 p-2 transition-colors duration-300 group-hover:bg-brand">
                                <img
                                    src={ctfImage(t.image)}
                                    alt=""
                                    width={320}
                                    height={180}
                                    loading="lazy"
                                    decoding="async"
                                    className="h-full w-full object-contain transition-transform duration-300 ease-out group-hover:scale-[1.05]"
                                />
                            </div>
                            <div className="min-w-0 px-1.5 pb-1 pt-2">
                                <p className="truncate text-sm font-semibold text-gray-900">{t.name}</p>
                                <FromPrice filters={t.filters} />
                            </div>
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    );
}
