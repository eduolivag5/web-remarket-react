import { lazy, Suspense, useEffect } from "react";
import { Routes, Route, useLocation, useNavigationType } from "react-router-dom";
import NavbarComponent from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import PageFallback from "./components/layout/PageFallback";
import ErrorBoundary from "./components/layout/ErrorBoundary";
import ApiStatusBanner from "./components/layout/ApiStatusBanner";
import Home from "./pages/Home";

// La Home se carga directamente (es la página de entrada); el resto bajo demanda,
// así el primer acceso descarga mucho menos JavaScript.
const ItemDetails = lazy(() => import("./pages/ItemDetails"));
const Catalog = lazy(() => import("./pages/Catalog"));
const CategoryDetails = lazy(() => import("./pages/CategoryDetails"));
const ProductsTags = lazy(() => import("./pages/ProductsTags"));
const EndFastTech = lazy(() => import("./pages/EndFastTech"));
const Profile = lazy(() => import("./pages/Profile"));
const Cart = lazy(() => import("./pages/Cart"));
const TermsOfUse = lazy(() => import("./pages/TermsOfUse"));
const LegalMentions = lazy(() => import("./pages/LegalMentions"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Warranty = lazy(() => import("./pages/Warranty"));
const Help = lazy(() => import("./pages/Help"));
const Privacy = lazy(() => import("./pages/Privacy"));
const Cookies = lazy(() => import("./pages/Cookies"));
const Sell = lazy(() => import("./pages/Sell"));

export default function App() {
    const location = useLocation();
    const navigationType = useNavigationType();

    // Al cambiar de página se vuelve arriba; con #ancla (p. ej. /profile#pedidos) se baja a esa sección.
    // Las páginas se cargan bajo demanda, así que se espera (máx. ~2 s) a que exista el elemento.
    useEffect(() => {
        const id = decodeURIComponent(location.hash.slice(1));
        // Recarga o atrás/adelante ("POP"): el navegador ya devuelve al usuario a donde estaba.
        // Antes aquí se forzaba scrollTo(0) y, al recargar a mitad de página, saltaba arriba del todo.
        if (navigationType === "POP" && !id) return;
        if (!id) {
            window.scrollTo({ top: 0, behavior: "instant" });
            return;
        }
        let frame = 0;
        const started = performance.now();
        const tryScroll = () => {
            const target = document.getElementById(id);
            if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
            else if (performance.now() - started < 2000) frame = requestAnimationFrame(tryScroll);
        };
        tryScroll();
        return () => cancelAnimationFrame(frame);
        // navigationType no se incluye a propósito: solo cuenta en el momento de cambiar de ruta
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [location.pathname, location.hash]);

    return (
        <div className="flex min-h-screen flex-col bg-[#f8f9fc]">
            <NavbarComponent />
            <main className="page-container flex-1 overflow-x-clip pb-32 pt-6 md:pb-20 md:pt-10">
                <ApiStatusBanner />
                {/* Un fallo al pintar (o al cargar una página tras un despliegue) no deja la web en blanco */}
                <ErrorBoundary resetKey={location.pathname}>
                    <Suspense fallback={<PageFallback />}>
                        <Routes>
                            <Route path="/" element={<Home />} />
                            <Route path="/catalog" element={<Catalog />} />
                            <Route path="/profile" element={<Profile />} />
                            <Route path="/cart" element={<Cart />} />
                            <Route path="/terms-of-use" element={<TermsOfUse />} />
                            <Route path="/legal-mentions" element={<LegalMentions />} />
                            <Route path="/products/details/:id" element={<ItemDetails />} />
                            <Route path="/products/:tags" element={<ProductsTags />} />
                            <Route path="/category/:id" element={<CategoryDetails />} />
                            <Route path="/category/:id/:tags" element={<ProductsTags />} />
                            <Route path="/end-fast-tech" element={<EndFastTech />} />
                            <Route path="/garantia" element={<Warranty />} />
                            <Route path="/ayuda" element={<Help />} />
                            <Route path="/privacidad" element={<Privacy />} />
                            <Route path="/cookies" element={<Cookies />} />
                            <Route path="/vender" element={<Sell />} />
                            <Route path="*" element={<NotFound />} />
                        </Routes>
                    </Suspense>
                </ErrorBoundary>
            </main>
            <Footer />
        </div>
    );
}
