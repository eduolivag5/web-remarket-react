import { usePageTitle } from "../lib/usePageTitle";

// Datos de ejemplo: sustituir por los datos reales del titular de ReMarket antes de publicar.
export default function LegalMentions() {
    usePageTitle("Aviso legal");
    return (
        <div className='space-y-10'>
            <h1 className='text-3xl uppercase text-center'>Aviso legal ReMarket</h1>

            <div className='space-y-10'>
                <div className="space-y-4">
                    <p>Denominación social: [Nombre del titular]</p>
                    <p>Domicilio social: [Dirección completa]</p>
                </div>
                <div className="space-y-4">
                    <p>Datos de registro: [Registro mercantil y número de inscripción]</p>
                    <p>Número de Identificación Fiscal: [NIF/CIF]</p>
                </div>
                <div className="space-y-4">
                    <p>Teléfono de contacto: [Teléfono]</p>
                    <p>Correo electrónico: [Correo de contacto]</p>
                    <p>Responsable: [Nombre del responsable]</p>
                </div>
            </div>

        </div>
    )
}
