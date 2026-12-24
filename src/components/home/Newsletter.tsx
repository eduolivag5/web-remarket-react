import { FormEvent } from "react";
import { toast } from "../../lib/toast";
import { Mail } from "lucide-react";

export default function Newsletter() {
    const submit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        toast({ title: "Muy pronto", description: "La suscripción a ofertas estará disponible en breve." });
        e.currentTarget.reset();
    };

    return (
        <section className="flex flex-col justify-between gap-6 rounded-2xl bg-brand p-6 ring-1 ring-inset ring-black/5 md:p-8">
            <div className="space-y-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/70 text-gray-900">
                    <Mail size={20} />
                </span>
                <h2 className="font-dm-serif text-2xl leading-tight text-gray-900 md:text-3xl">Las mejores ofertas, primero para ti</h2>
                <p className="text-sm text-gray-700">
                    Bajadas de precio, nuevos modelos y consejos para alargar la vida de tus dispositivos. Un correo a la semana, como mucho.
                </p>
            </div>
            <form onSubmit={submit} className="flex flex-col gap-2 sm:flex-row">
                <input
                    type="email"
                    required
                    placeholder="tu@email.com"
                    aria-label="Correo electrónico"
                    className="h-12 flex-1 rounded-xl border border-black/10 bg-white px-4 text-sm placeholder:text-gray-400 focus:outline-none"
                />
                <button type="submit" className="btn-primary h-12">Suscribirme</button>
            </form>
        </section>
    );
}
