import { Link } from "react-router-dom";
import React from "react";
import { Lock } from "lucide-react";
import Logo from "../ui/Logo";
import { CATEGORIES } from "../../lib/product";

const paymentsMethodsList = ["visa", "mastercard", "amex", "oney", "paypal", "apple_pay", "google_pay"];

/* Solo enlaces que llevan a algún sitio: nada de textos que parecen enlaces y no lo son */
const accountLinks = [
    { to: "/profile", label: "Mi cuenta" },
    { to: "/profile#pedidos", label: "Mis pedidos" },
    { to: "/profile#favoritos", label: "Favoritos" },
    { to: "/cart", label: "Cesta" },
];

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <div className="space-y-4">
            <h2 className="text-sm font-semibold text-gray-900">{title}</h2>
            <div className="flex flex-col gap-2.5 text-sm text-gray-500">{children}</div>
        </div>
    );
}

const linkClass = "w-fit transition-colors duration-300 hover:text-gray-900";

export default function Footer() {
    return (
        <footer className="border-t border-gray-200/80 bg-white pb-24 pt-14 md:pb-10">
            <div className="page-container">
                <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-3 lg:grid-cols-5">
                    <FooterColumn title="Comprar">
                        <Link to="/catalog" className={linkClass}>Todo el catálogo</Link>
                        {CATEGORIES.map(({ id, name }) => (
                            <Link key={id} to={`/category/${id}`} className={linkClass}>{name}</Link>
                        ))}
                    </FooterColumn>

                    <FooterColumn title="Tu cuenta">
                        {accountLinks.map(({ to, label }) => (
                            <Link key={to} to={to} className={linkClass}>{label}</Link>
                        ))}
                    </FooterColumn>

                    <FooterColumn title="Ayuda">
                        <Link to="/ayuda" className={linkClass}>Centro de ayuda</Link>
                        <Link to="/garantia" className={linkClass}>Garantía y devoluciones</Link>
                        <Link to="/garantia#envios" className={linkClass}>Envíos</Link>
                        <Link to="/ayuda#contacto" className={linkClass}>Contacto</Link>
                    </FooterColumn>

                    <FooterColumn title="Sobre ReMarket">
                        <Link to="/end-fast-tech" className={linkClass}>¿Quiénes somos?</Link>
                        <Link to="/vender" className={linkClass}>Vende tu móvil</Link>
                    </FooterColumn>

                    <FooterColumn title="Condiciones legales">
                        <Link to="/terms-of-use" className={linkClass}>Condiciones generales de uso</Link>
                        <Link to="/legal-mentions" className={linkClass}>Aviso legal</Link>
                        <Link to="/privacidad" className={linkClass}>Privacidad</Link>
                        <Link to="/cookies" className={linkClass}>Cookies</Link>
                    </FooterColumn>
                </div>

                <div className="mt-12 flex flex-wrap items-center gap-2">
                    <span className="mr-2 inline-flex items-center gap-1.5 text-sm font-medium text-gray-700">
                        <Lock size={14} className="text-gray-400" aria-hidden="true" /> Pago 100% seguro
                    </span>
                    {paymentsMethodsList.map((method) => (
                        <img
                            key={method}
                            src={`/payments/${method}.svg`}
                            alt={method.replace("_", " ")}
                            className="h-6"
                            loading="lazy"
                            decoding="async"
                        />
                    ))}
                </div>

                <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-gray-100 pt-8 text-sm text-gray-500 md:flex-row">
                    <Link to="/" aria-label="ReMarket, ir al inicio">
                        <Logo className="text-lg" markClassName="h-7 w-7" />
                    </Link>
                    <span className="text-center">© {new Date().getFullYear()} ReMarket · Tecnología reacondicionada con garantía</span>
                </div>
            </div>
        </footer>
    );
}
