import { Link } from "react-router-dom";
import InfoPage, { DemoNotice, InfoSection, TocItem } from "../components/info/InfoPage";
import { usePageTitle } from "../lib/usePageTitle";

const toc: TocItem[] = [
    { id: "responsable", label: "Responsable" },
    { id: "datos", label: "Qué datos tratamos" },
    { id: "donde", label: "Dónde se guardan" },
    { id: "terceros", label: "Servicios externos" },
    { id: "derechos", label: "Tus derechos" },
];

const dataRows = [
    { what: "Nombre, correo y teléfono", why: "Rellenar tus próximas compras y tu perfil", where: "Solo en tu navegador" },
    { what: "Cesta y pedidos de demostración", why: "Que la cesta y «Mis pedidos» funcionen", where: "Solo en tu navegador" },
    { what: "Favoritos, productos vistos y búsquedas", why: "Guardar tu lista de deseos y tu historial", where: "Solo en tu navegador" },
    { what: "Tasaciones guardadas", why: "Recuperar las ofertas de «Vende tu móvil»", where: "Solo en tu navegador" },
    { what: "Formulario de contacto", why: "En esta demo, no se envía ni se guarda", where: "En ningún sitio" },
];

export default function Privacy() {
    usePageTitle("Política de privacidad");

    return (
        <InfoPage
            crumb="Política de privacidad"
            title={<>Tus datos, <span className="highlight">en tu navegador</span></>}
            description="ReMarket no tiene servidor de cuentas: lo que guardas en esta web se queda en tu dispositivo. Aquí explicamos qué se guarda, para qué y cómo borrarlo."
            toc={toc}
        >
            <InfoSection id="responsable" title="Responsable del tratamiento">
                <p>
                    ReMarket Demo, S.L. (sociedad ficticia), con domicilio en Calle Ejemplo, 1, 28000 Madrid, y correo de
                    contacto hola@remarket.example. Puedes ver el resto de datos en el <Link to="/legal-mentions">aviso legal</Link>.
                </p>
            </InfoSection>

            <InfoSection id="datos" title="Qué datos tratamos y para qué">
                <p>Solo los que tú introduces o generas al usar la tienda:</p>
                <div className="card overflow-x-auto">
                    <table className="w-full min-w-[520px] text-left text-sm">
                        <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                            <tr>
                                <th scope="col" className="px-4 py-3 font-semibold">Dato</th>
                                <th scope="col" className="px-4 py-3 font-semibold">Finalidad</th>
                                <th scope="col" className="px-4 py-3 font-semibold">Dónde</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {dataRows.map(r => (
                                <tr key={r.what}>
                                    <th scope="row" className="px-4 py-3 font-semibold text-gray-900">{r.what}</th>
                                    <td className="px-4 py-3">{r.why}</td>
                                    <td className="px-4 py-3 whitespace-nowrap font-medium text-emerald-700">{r.where}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p>No creamos perfiles, no vendemos datos y no usamos tus datos para publicidad.</p>
            </InfoSection>

            <InfoSection id="donde" title="Dónde se guardan y cuánto tiempo">
                <p>
                    Todo se guarda en el <b>almacenamiento local de tu navegador</b> (localStorage), en este dispositivo.
                    No viaja a ningún servidor de ReMarket y otra persona no puede verlo desde otro dispositivo.
                </p>
                <p>
                    Se conserva hasta que lo borres. Puedes hacerlo cuando quieras desde <Link to="/profile">Mi cuenta</Link>,
                    con «Borrar mis datos», o desde la <Link to="/cookies">página de cookies</Link>. También se borra si
                    eliminas los datos de navegación de tu navegador.
                </p>
            </InfoSection>

            <InfoSection id="terceros" title="Servicios externos">
                <p>Para mostrar la tienda, tu navegador se conecta a estos servicios, que pueden ver tu dirección IP:</p>
                <ul className="list-disc space-y-2 pl-5">
                    <li><b>API de ReMarket</b>: devuelve el catálogo, los precios y las opiniones. No recibe tus datos personales.</li>
                    <li><b>Amazon CloudFront y Contentful</b>: sirven las fotos de los productos y algunas imágenes de la web.</li>
                    <li>
                        <b>YouTube</b>: solo si pulsas el vídeo de «Quiénes somos». Se usa el modo de privacidad mejorada
                        (youtube-nocookie.com), que no guarda cookies hasta que lo reproduces.
                    </li>
                </ul>
                <p>Las tipografías se sirven desde la propia web, sin conectar con Google Fonts.</p>
            </InfoSection>

            <InfoSection id="derechos" title="Tus derechos">
                <p>
                    Puedes acceder a tus datos, corregirlos o borrarlos en cualquier momento desde <Link to="/profile">Mi cuenta</Link>,
                    porque están en tu propio navegador. Si tienes cualquier duda, <Link to="/ayuda#contacto">escríbenos</Link>.
                    También puedes reclamar ante la Agencia Española de Protección de Datos (aepd.es).
                </p>
            </InfoSection>

            <DemoNotice>
                ReMarket es un proyecto de demostración: esta política describe cómo funciona realmente la web, pero el
                responsable y sus datos de contacto son ficticios.
            </DemoNotice>
        </InfoPage>
    );
}
