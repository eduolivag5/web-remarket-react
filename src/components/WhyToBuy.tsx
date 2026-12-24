const sections = [
    {
        title: "iPhone reacondicionado: ¿Por qué comprar iPhone reacondicionados con Back Market?",
        paragraphs: [
            <>Un iPhone reacondicionado es un smartphone reparado y limpiado profesionalmente después de su primera
                vida, siendo 100% funcional con posibles defectos estéticos. Su estado exterior se clasifica en
                grados como "correcto", "muy bueno" y "excelente". El rendimiento y la calidad de la cámara del
                iPhone reacondicionado son equivalentes a los nuevos, a un precio que puede ser hasta un 70% más
                barato.</>,
            <><b>Calidad garantizada:</b> Antes de ponerse a la venta, un móvil reacondicionado pasa por más de
                40 puntos de inspección obligatorios. Estos controles incluyen aspectos como la batería, que debe estar
                al menos al 85% de su capacidad para ser aceptada para su reventa. Se presta especial atención a la
                cámara, batería, Bluetooth, botones, salida de sonido, GPS, iCloud (en el caso de iPhones
                reacondicionados), micrófono, tacto, vibración, entre otros.</>,
            <><b>Garantía de dos años:</b> cualquier compra realizada en Back Market, por ejemplo, tiene una
                garantía mínima de dos años. Además, se ofrece un periodo de prueba de 30 días, brindando tranquilidad
                al comprador.</>,
            <><b>Impacto ecológico positivo:</b> Se estima que comprar un producto reacondicionado puede ahorrar
                hasta un 80% de las emisiones de CO2 a lo largo del ciclo de vida del dispositivo. Además, se evita la
                extracción de una cantidad considerable (aproximadamente 10 veces el peso del dispositivo) de materias
                primas raras en áreas conflictivas.</>,
        ],
    },
    {
        title: "iPhones baratos y buenos: ¿Hay ofertas con Back Market?",
        paragraphs: [
            <>Con Back Market tienes ofertas todos los días del año, por lo que comprarás un iPhone barato,
                ya que comprando reacondicionado siempre te ahorras dinero, hasta un 70%.</>,
        ],
    },
    {
        title: "¿Cuál es la diferencia entre un iPhone de segunda mano, uno usado y los iPhone reacondicionados de Back Market?",
        paragraphs: [
            <>La diferencia entre un teléfono reacondicionado y uno de segunda mano es sencilla: generalmente,
                los iPhone de segunda mano no suelen someterse a una revisión antes de ser puestos a la venta.
                Esto puede traducirse en un precio más bajo, pero la incertidumbre respecto al funcionamiento
                del producto puede llevar a costos adicionales inesperados. En caso de cualquier inconveniente
                técnico, tampoco cuentas con respaldo alguno, lo que implica que podrías quedarte con un
                dispositivo que no funciona correctamente.</>,
            <>Los iPhone reacondicionados de Back Market son sometidos a pruebas exhaustivas y reparaciones
                necesarias, asegurando que cumplan con estándares de calidad y funcionalidad.</>,
        ],
    },
    {
        title: "Financiar iPhone: ¿Puedo pagar mi iPhone a plazos?",
        paragraphs: [
            <>Por supuesto que puedes obtener tu iPhone financiado, y para
                ello puedes hacerlo a través de Oney. Puedes financiar la compra en 3, 4 o 6 plazos y tienes 14
                días para renunciar al crédito.</>,
        ],
    },
];

export default function WhyToBuy() {
    return (
        <section className="card space-y-8 p-6 md:p-10">
            {sections.map((section) => (
                <article key={section.title} className="max-w-3xl space-y-3">
                    <h2 className="text-lg font-semibold leading-snug text-gray-900">{section.title}</h2>
                    {section.paragraphs.map((p, i) => (
                        <p key={i} className="text-sm leading-relaxed text-gray-600 [&_b]:font-semibold [&_b]:text-gray-900">{p}</p>
                    ))}
                </article>
            ))}
        </section>
    )
}
