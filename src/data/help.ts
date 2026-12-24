/*
 * Preguntas del centro de ayuda, agrupadas por tema.
 * Las respuestas pueden incluir un enlace interno (link) a la página que amplía la información.
 */

export interface HelpQuestion {
    question: string;
    answer: string;
    link?: { to: string; label: string };
}

export interface HelpTopic {
    id: string;
    title: string;
    description: string;
    questions: HelpQuestion[];
}

export const helpTopics: HelpTopic[] = [
    {
        id: "pedidos",
        title: "Pedidos y envíos",
        description: "Plazos, seguimiento y cambios en tu pedido",
        questions: [
            {
                question: "¿Cuánto tarda en llegar mi pedido?",
                answer: "En la Península, entre 48 y 72 horas laborables. A Baleares, de 3 a 5 días, y a Canarias, Ceuta y Melilla, de 5 a 7 días. El envío es siempre gratuito.",
                link: { to: "/garantia#envios", label: "Ver plazos de envío" },
            },
            {
                question: "¿Dónde puedo ver mis pedidos?",
                answer: "En Mi cuenta, en la sección «Mis pedidos», tienes todos tus pedidos con su número, fecha, productos e importe.",
                link: { to: "/profile#pedidos", label: "Ir a Mis pedidos" },
            },
            {
                question: "¿Puedo cambiar la dirección o cancelar un pedido?",
                answer: "Sí, mientras no haya salido del almacén. Escríbenos con tu número de pedido lo antes posible y lo gestionamos.",
                link: { to: "/ayuda#contacto", label: "Contactar" },
            },
            {
                question: "¿Qué hago si el paquete llega dañado?",
                answer: "Haz una foto del paquete y del dispositivo y escríbenos en las 48 horas siguientes a la entrega. Te enviamos uno nuevo sin coste.",
            },
        ],
    },
    {
        id: "estados",
        title: "Estados y calidad",
        description: "Qué significa cada estado y cómo se revisan",
        questions: [
            {
                question: "¿Cuál es la diferencia entre un móvil de segunda mano, uno usado y los reacondicionados de ReMarket?",
                answer: "Los dispositivos de segunda mano no suelen revisarse antes de venderse. Los reacondicionados de ReMarket pasan más de 25 pruebas, se reparan si hace falta y se venden con 24 meses de garantía y 30 días de prueba.",
            },
            {
                question: "¿Qué diferencia hay entre los estados Correcto, Muy bueno, Excelente y Premium?",
                answer: "Solo cambia el aspecto exterior: Correcto tiene marcas de uso visibles, Muy bueno microarañazos leves, Excelente está casi como nuevo y Premium es impecable y con batería nueva. Todos funcionan al 100% y tienen la misma garantía.",
            },
            {
                question: "¿Funcionan igual que uno nuevo?",
                answer: "Sí. Cada dispositivo se revisa por completo (pantalla, batería, cámaras, conectividad, sensores…) y solo se vende si funciona como debe.",
            },
            {
                question: "¿Vienen con accesorios?",
                answer: "Incluyen un cable de carga compatible. El cargador de pared y los auriculares no se incluyen, igual que en la mayoría de los dispositivos nuevos actuales.",
            },
        ],
    },
    {
        id: "bateria",
        title: "Batería",
        description: "Capacidad, batería nueva y cuidados",
        questions: [
            {
                question: "¿Qué capacidad tiene la batería?",
                answer: "Como mínimo, el 85% de su capacidad original. Si eliges «Batería nueva» en la ficha del producto, se sustituye por una al 100%.",
            },
            {
                question: "¿La batería tiene garantía?",
                answer: "Sí, está cubierta por los 24 meses de garantía si pierde capacidad de forma anómala.",
                link: { to: "/garantia#bateria", label: "Más sobre la batería" },
            },
            {
                question: "¿Cómo alargo la vida de la batería?",
                answer: "Evita dejarla al 0% o cargarla al 100% a menudo, no la expongas al calor y usa cargadores certificados. Muchos dispositivos tienen una opción de carga optimizada: actívala.",
            },
        ],
    },
    {
        id: "garantia",
        title: "Garantía y devoluciones",
        description: "24 meses de garantía y 30 días de prueba",
        questions: [
            {
                question: "¿Cuánto dura la garantía?",
                answer: "24 meses desde la entrega, para todos los estados. Cubre averías de hardware, batería y software de origen.",
                link: { to: "/garantia#garantia", label: "Ver qué cubre" },
            },
            {
                question: "¿Puedo devolver un producto si no me convence?",
                answer: "Sí, tienes 30 días desde la entrega para devolverlo gratis por cualquier motivo. El reembolso llega en un máximo de 5 días hábiles desde que lo recibimos.",
                link: { to: "/garantia#devoluciones", label: "Cómo devolverlo" },
            },
            {
                question: "¿Qué tengo que hacer antes de devolverlo?",
                answer: "Haz una copia de seguridad, desactiva el bloqueo de la cuenta (Buscar mi iPhone, Google o Samsung) y restablece los ajustes de fábrica.",
            },
        ],
    },
    {
        id: "pagos",
        title: "Pagos",
        description: "Métodos de pago y financiación",
        questions: [
            {
                question: "¿Qué métodos de pago aceptáis?",
                answer: "Tarjetas Visa, Mastercard y American Express, PayPal, Apple Pay, Google Pay y pago a plazos con Oney.",
            },
            {
                question: "Financiar móviles: ¿puedo pagar mi móvil a plazos?",
                answer: "Sí, a través de Oney puedes pagar en 3, 4 o 6 plazos, y tienes 14 días para renunciar al crédito.",
            },
            {
                question: "¿Es seguro pagar en ReMarket?",
                answer: "Los pagos se procesan con cifrado y autenticación reforzada. ReMarket nunca ve ni guarda los datos completos de tu tarjeta.",
            },
            {
                question: "Móviles baratos y buenos: ¿hay ofertas en ReMarket?",
                answer: "Todos los días: comprar reacondicionado te ahorra hasta un 70% frente a nuevo. Echa un vistazo a la sección «Menos de 300 €» del catálogo.",
                link: { to: "/catalog?maxPrice=300&sort=price_asc", label: "Ver ofertas" },
            },
        ],
    },
    {
        id: "vender",
        title: "Vender tu dispositivo",
        description: "Tasación, envío y pago",
        questions: [
            {
                question: "¿Cómo vendo mi móvil?",
                answer: "Elige tu modelo en el tasador, responde unas preguntas sobre su estado y verás una oferta al momento. Si la aceptas, te enviamos una etiqueta de envío gratuita.",
                link: { to: "/vender", label: "Tasar mi móvil" },
            },
            {
                question: "¿Cuánto tiempo es válida la oferta?",
                answer: "7 días. Puedes guardarla en Mi cuenta y aceptarla en ese plazo.",
            },
            {
                question: "¿Qué pasa si el estado no coincide con lo que indiqué?",
                answer: "Te enviamos una nueva oferta ajustada. Si no la aceptas, te devolvemos el dispositivo gratis.",
            },
        ],
    },
    {
        id: "cuenta",
        title: "Cuenta y privacidad",
        description: "Tus datos, favoritos y cómo borrarlos",
        questions: [
            {
                question: "¿Dónde se guardan mis datos?",
                answer: "En esta demo, tus datos, pedidos, favoritos y cesta se guardan solo en tu navegador. No se envían a ningún servidor.",
                link: { to: "/privacidad", label: "Política de privacidad" },
            },
            {
                question: "¿Cómo borro mis datos?",
                answer: "En Mi cuenta, al final de la columna lateral, pulsa «Borrar mis datos». Se eliminan todos los datos guardados en este navegador.",
                link: { to: "/profile", label: "Ir a Mi cuenta" },
            },
            {
                question: "¿Usáis cookies?",
                answer: "No usamos cookies propias ni de publicidad. Solo guardamos en tu navegador lo necesario para que funcionen la cesta, la cuenta y los favoritos.",
                link: { to: "/cookies", label: "Política de cookies" },
            },
        ],
    },
];
