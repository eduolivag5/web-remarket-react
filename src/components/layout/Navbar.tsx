import { useCallback } from "react";
import { Smartphone, Tablet, Laptop, Home, User, ShoppingBag, Heart, Search, LayoutGrid, Truck, ShieldCheck, RefreshCw } from "lucide-react";
import { NavLink, Link, useNavigate, useSearchParams } from "react-router-dom";
import SearchInput from "../catalog/SearchInput";
import { useCart } from "../../lib/cart";
import { useFavorites } from "../../lib/account";
import Toaster from "../ui/Toaster";
import Logo from "../ui/Logo";

const categories = [
  { id: "1", name: "Móviles", icon: Smartphone },
  { id: "2", name: "Tablets", icon: Tablet },
  { id: "4", name: "Portátiles", icon: Laptop },
];

const secondaryLinks = [
  { to: "/catalog?maxPrice=300&sort=price_asc", label: "Menos de 300 €" },
  { to: "/catalog?status=4", label: "Estado Premium" },
  { to: "/vender", label: "Vende tu móvil" },
  { to: "/end-fast-tech", label: "Sostenibilidad" },
];

const mobileItems = [
  { id: "home", name: "Inicio", icon: Home, path: "/", end: true },
  { id: "catalog", name: "Buscar", icon: Search, path: "/catalog", end: false },
  ...categories.map((c) => ({ ...c, path: `/category/${c.id}`, end: false })),
];

const perks = [
  { icon: Truck, text: "Envío gratis en 48-72 h" },
  { icon: RefreshCw, text: "30 días de prueba" },
  { icon: ShieldCheck, text: "24 meses de garantía" },
];

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `flex shrink-0 items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors duration-300 ${
    isActive ? "bg-gray-900 text-white" : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
  }`;

export default function NavbarComponent() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { count } = useCart();
  const favorites = useFavorites().length;

  const onSearch = useCallback((value: string | undefined) => {
    navigate(value ? `/catalog?search=${encodeURIComponent(value)}` : "/catalog");
  }, [navigate]);

  return (
    <>
      <Toaster />

      {/* Franja de ventajas (no fija) */}
      <div className="bg-gray-900 text-white">
        <div className="page-container no-scrollbar flex h-9 items-center justify-center gap-8 overflow-x-auto text-xs font-medium">
          {perks.map(({ icon: Icon, text }, i) => (
            <span key={text} className={`shrink-0 items-center gap-1.5 ${i === 0 ? "flex" : "hidden sm:flex"}`}>
              <Icon size={14} className="text-brand" />
              {text}
            </span>
          ))}
        </div>
      </div>

      {/* Cabecera: sticky y opaca (sin backdrop-blur, que es costoso al hacer scroll) */}
      <header className="sticky top-0 z-50 border-b border-gray-200/80 bg-white">
        <div className="page-container flex h-16 items-center gap-4 md:gap-8">
          <Link to="/" className="shrink-0" aria-label="ReMarket, ir al inicio">
            <Logo className="text-lg md:text-xl" markClassName="h-7 w-7 md:h-8 md:w-8" />
          </Link>

          <SearchInput
            value={params.get("search") ?? ""}
            onSearch={onSearch}
            suggestions
            className="hidden max-w-xl flex-1 md:block"
          />

          <div className="ml-auto flex items-center gap-2">
            <Link
              to="/profile#favoritos"
              className="btn-icon relative"
              aria-label={favorites > 0 ? `Favoritos, ${favorites} ${favorites === 1 ? "producto" : "productos"}` : "Favoritos"}
            >
              <Heart size={18} className={favorites > 0 ? "fill-rose-500 text-rose-500" : undefined} />
              {favorites > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-gray-900 px-1 text-[11px] font-bold tabular-nums text-white ring-2 ring-white"
                >
                  {favorites > 9 ? "9+" : favorites}
                </span>
              )}
            </Link>
            <Link
              to="/cart"
              className="btn-icon relative"
              aria-label={count > 0 ? `Cesta, ${count} ${count === 1 ? "producto" : "productos"}` : "Cesta"}
            >
              <ShoppingBag size={18} />
              {count > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-[11px] font-bold tabular-nums text-gray-900 ring-2 ring-white"
                >
                  {count > 9 ? "9+" : count}
                </span>
              )}
            </Link>
            <Link
              to="/profile"
              className="hidden items-center gap-2 rounded-full border border-gray-200 bg-white py-2 pl-2 pr-4 text-sm font-semibold text-gray-700 transition-colors duration-300 hover:bg-gray-50 md:flex"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gray-100">
                <User size={14} />
              </span>
              Mi cuenta
            </Link>
            {/* En móvil, la cuenta va aquí: la barra inferior queda para navegar */}
            <Link to="/profile" className="btn-icon md:hidden" aria-label="Mi cuenta">
              <User size={18} />
            </Link>
          </div>
        </div>

        {/* Segunda fila: categorías y accesos rápidos (en móvil ya están en la barra inferior) */}
        <nav className="hidden border-t border-gray-100 md:block" aria-label="Categorías">
          <div className="page-container no-scrollbar flex h-12 items-center gap-1 overflow-x-auto">
            <NavLink to="/catalog" end className={navLinkClass}>
              <LayoutGrid size={15} /> Todo
            </NavLink>
            {categories.map(({ id, name, icon: Icon }) => (
              <NavLink key={id} to={`/category/${id}`} className={navLinkClass}>
                <Icon size={15} /> {name}
              </NavLink>
            ))}
            <span className="mx-2 h-5 w-px shrink-0 bg-gray-200" aria-hidden="true" />
            {secondaryLinks.map(({ to, label }) => (
              <Link key={label} to={to} className="shrink-0 rounded-full px-3 py-1.5 text-sm font-medium text-gray-500 transition-colors duration-300 hover:text-gray-900">
                {label}
              </Link>
            ))}
          </div>
        </nav>
      </header>

      {/* Barra inferior (móvil) */}
      <nav
        className="fixed inset-x-0 bottom-0 z-50 border-t border-gray-200 bg-white pb-[env(safe-area-inset-bottom)] md:hidden"
        aria-label="Navegación principal"
      >
        <div className="mx-auto flex h-16 max-w-md items-stretch justify-around px-2">
          {mobileItems.map(({ id, name, icon: Icon, path, end }) => (
            <NavLink
              key={id}
              to={path}
              end={end}
              className={({ isActive }) =>
                `flex flex-1 flex-col items-center justify-center gap-1 text-[10px] font-semibold transition-colors duration-300 ${
                  isActive ? "text-gray-900" : "text-gray-400 active:text-gray-600"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors duration-300 ${
                      isActive ? "bg-brand" : ""
                    }`}
                  >
                    <Icon size={20} strokeWidth={isActive ? 2.25 : 2} />
                  </span>
                  {name}
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </>
  );
}
