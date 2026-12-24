import { Link } from "react-router-dom"
import { Search, TrendingUp } from "lucide-react"

const popular = ["iPhone", "Galaxy", "iPad", "MacBook", "Pixel", "Xiaomi", "Surface", "Galaxy Tab"]

const brands = [
    { name: "Apple", to: "/products/apple" },
    { name: "Samsung", to: "/products/samsung" },
    { name: "Google", to: "/products/google" },
    { name: "Xiaomi", to: "/catalog?search=xiaomi" },
    { name: "Microsoft", to: "/catalog?search=surface" },
    { name: "Huawei", to: "/catalog?search=huawei" },
]

/* Búsquedas populares y marcas: accesos directos compactos */
export default function TrendingSearches() {
    return (
        <section className="grid gap-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:gap-10">
            <div className="space-y-3">
                <p className="flex items-center gap-2 text-sm font-semibold text-gray-900">
                    <TrendingUp size={16} className="text-gray-900" /> Lo más buscado
                </p>
                <div className="flex flex-wrap gap-2">
                    {popular.map((term) => (
                        <Link
                            key={term}
                            to={`/catalog?search=${encodeURIComponent(term)}`}
                            className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3.5 py-2 text-sm font-medium text-gray-700 transition-colors duration-300 hover:border-gray-900 hover:text-gray-900"
                        >
                            <Search size={13} className="text-gray-400" /> {term}
                        </Link>
                    ))}
                </div>
            </div>

            <div className="space-y-3">
                <p className="text-sm font-semibold text-gray-900">Marcas populares</p>
                <div className="grid grid-cols-3 gap-2">
                    {brands.map((b) => (
                        <Link
                            key={b.name}
                            to={b.to}
                            className="flex h-12 items-center justify-center rounded-xl bg-white px-4 ring-1 ring-inset ring-gray-200/80 text-sm font-bold tracking-tight text-gray-700 transition-colors duration-300 hover:bg-gray-900 hover:text-white"
                        >
                            {b.name}
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    )
}
