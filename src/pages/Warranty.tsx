import { Link } from "react-router-dom";
import { Check, PackageCheck, RotateCcw, ShieldCheck, Truck, X } from "lucide-react";
import InfoPage, { DemoNotice, InfoSection, TocItem } from "../components/info/InfoPage";
import { usePageTitle } from "../lib/usePageTitle";

const toc: TocItem[] = [
    { id: "garantia", label: "Garantía de 24 meses" },
    { id: "usar-garantia", label: "Cómo usar la garantía" },
    { id: "devoluciones", label: "30 días de prueba" },
    { id: "envios", label: "Envíos" },
    { id: "bateria", label: "Batería" },
];

const highlights = [
    { icon: ShieldCheck, value: "24 meses", label: "de garantía comercial" },
    { icon: RotateCcw, value: "30 días", label: "para probarlo y devolverlo" },
    { icon: Truck, value: "Gratis", label: "envío en 48–72 h" },
    { icon: PackageCheck, value: "0 €", label: "por devolverlo" },
];

const covered = [
    "Averías de hardware: placa, pantalla, altavoces, micrófono, cámaras, botones y conectores",
    "Fallos de batería que no estén causados por un mal uso",
    "Problemas de software de origen que impidan usar el dispositivo con normalidad",
    "Defectos de la reparación o del reacondicionamiento",
];

const notCovered = [
    "Caídas, golpes, roturas de pantalla o daños por líquidos posteriores a la entrega",
    "El desgaste estético normal por el uso (arañazos nuevos, marcas)",
    "Reparaciones hechas fuera de ReMarket o por servicios no autorizados",
    "Pérdida de datos: haz siempre una copia de seguridad antes de enviarlo",
];

const warrantySteps = [
    { title: "Cuéntanos qué pasa", text: "Escríbenos desde el formulario de contacto con tu número de pedido y una breve descripción del problema." },
    { title: "Envíalo gratis", text: "Te mandamos una etiqueta de envío prepagada. Solo tienes que empaquetarlo y dejarlo en un punto de recogida." },
    { title: "Lo reparamos o sustituimos", text: "Lo diagnosticamos en un máximo de 5 días hábiles. Si no se puede reparar, te enviamos otro equivalente o te devolvemos el dinero." },
];

const shipping = [
    { zone: "Península", time: "48–72 h laborables", price: "Gratis" },
    { zone: "Islas Baleares", time: "3–5 días laborables", price: "Gratis" },
    { zone: "Canarias, Ceuta y Melilla", time: "5–7 días laborables", price: "Gratis (aranceles aparte)" },
];

export default function Warranty() {
    usePageTitle("Garantía y devoluciones", "24 meses de garantía, 30 días de prueba y envío gratuito en todos los dispositivos reacondicionados de ReMarket.");

    return (
        <InfoPage
            crumb="Garantía y devoluciones"
            title={<>Compra con <span className="highlight">tranquilidad</span></>}
            description="Todos los dispositivos de ReMarket incluyen 24 meses de garantía, 30 días de prueba y envío gratuito. Aquí te contamos cómo funciona cada cosa."
            toc={toc}
            intro={
                <dl className="grid grid-cols-2 gap-x-6 gap-y-6 border-y border-gray-200/80 py-6 md:grid-cols-4">
                    {highlights.map(({ icon: Icon, value, label }) => (
                        <div key={label} className="flex items-start gap-3">
                            <Icon size={20} className="mt-0.5 shrink-0 text-emerald-700" aria-hidden="true" />
                            <div>
                                <dt className="font-bold text-gray-900 md:text-lg">{value}</dt>
                                <dd className="text-xs text-gray-500 md:text-sm">{label}</dd>
                            </div>
                        </div>
                    ))}
                </dl>
            }
        >
            <InfoSection id="garantia" eyebrow="Garantía" title="24 meses de garantía comercial">
                <p>
                    Cada dispositivo pasa más de 25 controles antes de venderse. Aun así, si algo falla en los
                    <b> 24 meses</b> siguientes a la entrega, lo reparamos, lo sustituimos o te devolvemos el dinero.
                    La garantía es la misma para todos los estados: Correcto, Muy bueno, Excelente y Premium.
                </p>
                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="card space-y-3 p-5">
                        <p className="font-semibold text-gray-900">Qué cubre</p>
                        <ul className="space-y-2.5 text-sm">
                            {covered.map(t => (
                                <li key={t} className="flex items-start gap-2.5">
                                    <Check size={16} className="mt-0.5 shrink-0 text-emerald-600" aria-hidden="true" /> {t}
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="card space-y-3 p-5">
                        <p className="font-semibold text-gray-900">Qué no cubre</p>
                        <ul className="space-y-2.5 text-sm">
                            {notCovered.map(t => (
                                <li key={t} className="flex items-start gap-2.5">
                                    <X size={16} className="mt-0.5 shrink-0 text-red-500" aria-hidden="true" /> {t}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </InfoSection>

            <InfoSection id="usar-garantia" eyebrow="Paso a paso" title="Cómo usar la garantía">
                <ol className="grid gap-6 sm:grid-cols-3">
                    {warrantySteps.map((s, i) => (
                        <li key={s.title} className="space-y-2">
                            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-sm font-bold text-gray-900">{i + 1}</span>
                            <p className="font-semibold text-gray-900">{s.title}</p>
                            <p className="text-sm">{s.text}</p>
                        </li>
                    ))}
                </ol>
                <p>
                    ¿Tienes un problema con tu dispositivo? <Link to="/ayuda#contacto">Escríbenos</Link> y te respondemos en menos de 24 horas laborables.
                </p>
            </InfoSection>

            <InfoSection id="devoluciones" eyebrow="Devoluciones" title="30 días de prueba">
                <p>
                    Tienes <b>30 días desde la entrega</b> para probar el dispositivo con calma. Si no te convence, por el
                    motivo que sea, puedes devolverlo gratis y te reembolsamos el importe completo.
                </p>
                <ul className="space-y-2.5">
                    <li className="flex items-start gap-2.5"><Check size={16} className="mt-1 shrink-0 text-emerald-600" aria-hidden="true" /> Sin dar explicaciones ni pagar gastos de envío.</li>
                    <li className="flex items-start gap-2.5"><Check size={16} className="mt-1 shrink-0 text-emerald-600" aria-hidden="true" /> El reembolso llega al mismo medio de pago en un máximo de 5 días hábiles desde que recibimos el dispositivo.</li>
                    <li className="flex items-start gap-2.5"><Check size={16} className="mt-1 shrink-0 text-emerald-600" aria-hidden="true" /> Si lo prefieres, lo cambiamos por otro modelo, estado o color.</li>
                </ul>
                <p>
                    Antes de enviarlo, <b>desactiva el bloqueo de la cuenta</b> (Buscar mi iPhone, cuenta de Google o
                    Samsung) y restablécelo a los ajustes de fábrica. Si sigue bloqueado no podemos procesar la devolución.
                </p>
            </InfoSection>

            <InfoSection id="envios" eyebrow="Envíos" title="Plazos y costes de envío">
                <p>Todos los envíos son gratuitos, con seguimiento y en embalaje protector reciclable.</p>
                <div className="card overflow-hidden">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                            <tr>
                                <th scope="col" className="px-4 py-3 font-semibold">Destino</th>
                                <th scope="col" className="px-4 py-3 font-semibold">Plazo</th>
                                <th scope="col" className="px-4 py-3 font-semibold">Coste</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {shipping.map(s => (
                                <tr key={s.zone}>
                                    <th scope="row" className="px-4 py-3 font-semibold text-gray-900">{s.zone}</th>
                                    <td className="px-4 py-3">{s.time}</td>
                                    <td className="px-4 py-3 font-medium text-emerald-700">{s.price}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p className="text-sm">Los pedidos hechos antes de las 14:00 en días laborables salen ese mismo día.</p>
            </InfoSection>

            <InfoSection id="bateria" eyebrow="Batería" title="¿Qué pasa con la batería?">
                <p>
                    Las baterías tienen siempre <b>al menos un 85% de su capacidad original</b>. Si eliges la opción de
                    batería nueva, se sustituye por una al 100%. En ambos casos, la batería está cubierta por los 24
                    meses de garantía si pierde capacidad de forma anómala.
                </p>
            </InfoSection>

            <DemoNotice>
                ReMarket es un proyecto de demostración sin actividad comercial: estas condiciones son un ejemplo y no
                se aplican a ninguna compra real.
            </DemoNotice>
        </InfoPage>
    );
}
