import { Link } from "react-router-dom";
import { Twitter, Facebook, Linkedin, Instagram } from "lucide-react";
import React from "react";

interface SocialNetwork {
    icon: React.ElementType;
    label: string;
    link: string;
}

const socialNetworkList: SocialNetwork[] = [
    { icon: Twitter, label: "Twitter", link: "https://www.twitter.com/back_market_es" },
    { icon: Facebook, label: "Facebook", link: "https://www.facebook.com/Back-Market-Espa%C3%B1a-196051144097157" },
    { icon: Instagram, label: "Instagram", link: "https://www.instagram.com/backmarket_es" },
    { icon: Linkedin, label: "LinkedIn", link: "https://es.linkedin.com/company/back-market" },
];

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

const linkClass = "w-fit transition-colors duration-150 hover:text-gray-900";

export default function Footer() {
    return (
        <footer className="border-t border-gray-200/80 bg-white pb-24 pt-14 md:pb-10">
            <div className="page-container">
                <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
                    <FooterColumn title="Sobre ReMarket">
                        <Link to="/end-fast-tech" className={linkClass}>¿Quiénes somos?</Link>
                        <a
                            href="https://es.trustpilot.com/review/www.backmarket.es"
                            target="_blank"
                            rel="noopener noreferrer"
                            className={linkClass}
                        >
                            Trustpilot
                        </a>
                        <div className="flex gap-2 pt-1">
                            {socialNetworkList.map((net) => (
                                <a
                                    key={net.link}
                                    href={net.link}
                                    aria-label={net.label}
                                    className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-gray-600 transition-colors duration-150 hover:bg-gray-900 hover:text-white"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    <net.icon size={15} />
                                </a>
                            ))}
                        </div>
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
                    <span>© {new Date().getFullYear()} ReMarket</span>
                    <div className="flex items-center gap-2">
                        <a
                            href="https://app.backmarket.com/Mlqg/h4q0hjmn?&af_ad=es&af_adset=footer"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <img src="/google-play.svg" alt="Disponible en Google Play" className="h-10" loading="lazy" decoding="async" />
                        </a>
                        <a
                            href="https://app.backmarket.com/Mlqg/3yvv1eit?&af_ad=es&af_adset=footer"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <img src="/apple-store.svg" alt="Descargar en App Store" className="h-10" loading="lazy" decoding="async" />
                        </a>
                    </div>
                </div>
            </div>
        </footer>
    );
}
