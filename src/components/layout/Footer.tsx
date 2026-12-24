import { Link } from "react-router-dom";
import React from "react";
import Logo from "../ui/Logo";

const servicesList = ["Garantía comercial", "Seguros", "Renove", "Descuento estudiantes", "Pago 100% seguro"];
const paymentsMethodsList = ["visa", "mastercard", "amex", "oney", "paypal", "apple_pay", "google_pay"];
const buyingGuidesList = ["Guías de compra", "Comparar productos", "Ideas de regalos"];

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
                <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
                    <FooterColumn title="Sobre ReMarket">
                        <Link to="/end-fast-tech" className={linkClass}>¿Quiénes somos?</Link>
                        <Link to="/#faq" className={linkClass}>Preguntas frecuentes</Link>
                        <Link to="/profile" className={linkClass}>Mi cuenta</Link>
                    </FooterColumn>

                    <FooterColumn title="Servicios">
                        {servicesList.map((service) => <span key={service}>{service}</span>)}
                    </FooterColumn>

                    <FooterColumn title="Guías de compra">
                        {buyingGuidesList.map((guide) => <span key={guide}>{guide}</span>)}
                    </FooterColumn>

                    <FooterColumn title="Condiciones legales">
                        <Link to="/terms-of-use" className={linkClass}>Condiciones generales de uso</Link>
                        <Link to="/legal-mentions" className={linkClass}>Aviso legal</Link>
                    </FooterColumn>
                </div>

                <div className="mt-12 flex flex-wrap items-center gap-2">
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
