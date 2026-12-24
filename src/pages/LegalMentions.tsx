import { Info } from "lucide-react";
import { usePageTitle } from "../lib/usePageTitle";

/*
 * ReMarket es una web de demostración: los datos de esta página son ficticios a propósito
 * (dominio reservado .example, NIF y teléfono con ceros) para no coincidir con ninguna empresa real.
 */
export default function LegalMentions() {
    usePageTitle("Aviso legal");
    return (
        <div className='space-y-10'>
            <h1 className='text-3xl uppercase text-center'>Aviso legal ReMarket</h1>

            <p className="mx-auto flex max-w-2xl items-start gap-3 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
                <Info size={18} className="mt-0.5 shrink-0" />
                ReMarket es un proyecto de demostración sin actividad comercial. No se venden productos ni se
                tramitan pedidos reales, y los datos de esta página son ficticios.
            </p>

            <div className='space-y-10'>
                <div className="space-y-4">
                    <p>Denominación social: ReMarket Demo, S.L. (sociedad ficticia)</p>
                    <p>Domicilio social: Calle Ejemplo, 1, 28000 Madrid, España</p>
                </div>
                <div className="space-y-4">
                    <p>Datos de registro: no inscrita (proyecto de demostración)</p>
                    <p>Número de Identificación Fiscal: B00000000</p>
                </div>
                <div className="space-y-4">
                    <p>Teléfono de contacto: +34 900 000 000</p>
                    <p>Correo electrónico: hola@remarket.example</p>
                    <p>Responsable: Equipo de ReMarket</p>
                </div>
            </div>

        </div>
    )
}
