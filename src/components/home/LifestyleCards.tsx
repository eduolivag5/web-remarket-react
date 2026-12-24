import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { ctfImage } from "../../lib/images";

// Fotos servidas desde Contentful (608x406); el texto va en HTML, no dentro de la imagen
const cards = [
    {
        title: "Revisado por expertos",
        text: "Cada dispositivo pasa 25 puntos de control y se limpia a fondo antes de llegar a ti.",
        cta: "Cómo lo hacemos",
        to: "/end-fast-tech",
        image: "6JwPsUBy4xeWpp6rCxedID/379bceda27c39566effeb40778cc41e1/738c6ff6-7f90-4b2a-9dce-4ef2a0f919f5.png",
        alt: "Técnico con guantes limpiando la pantalla de un portátil",
    },
    {
        title: "iPhone como nuevo",
        text: "Modelos recientes con la batería revisada y hasta un 70 % más baratos que nuevos.",
        cta: "Ver iPhone",
        to: "/catalog?category=1&brand=1",
        image: "4PtDjUVJ7uBEDfWmUD4XFH/07ac30111e935ca3c2d29c107410b7e7/3cd41d82-869a-4f2f-8690-98c029b01b3a.png",
        alt: "iPhone rosa dentro de un cajón con material de manualidades",
    },
    {
        title: "Hecho para el día a día",
        text: "24 meses de garantía y 30 días para devolverlo si no te convence.",
        cta: "Explorar catálogo",
        to: "/catalog",
        image: "1VTgKbzbVNpPyH5YTTCHvZ/b69b5c568af69dec826ccaa911b77af8/61439150-9b68-45e9-8faa-0bae7d91d707.png",
        alt: "Móvil sobre una mesa entre cereales y leche derramada",
    },
];

export default function LifestyleCards() {
    return (
        <section className="grid gap-4 md:grid-cols-3">
            {cards.map((c) => (
                <Link key={c.title} to={c.to} className="card-interactive group flex flex-col overflow-hidden">
                    <div className="aspect-[3/2] overflow-hidden bg-gray-100">
                        <img
                            src={ctfImage(c.image)}
                            alt={c.alt}
                            width={608}
                            height={406}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                        />
                    </div>
                    <div className="flex flex-1 flex-col gap-2 p-5">
                        <h3 className="font-dm-serif text-2xl leading-tight text-gray-900">{c.title}</h3>
                        <p className="flex-1 text-sm text-gray-500">{c.text}</p>
                        <span className="link-arrow mt-1">{c.cta} <ArrowRight size={16} /></span>
                    </div>
                </Link>
            ))}
        </section>
    );
}
