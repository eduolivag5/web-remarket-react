import { FormEvent, useEffect, useState } from "react";
import { Search, X } from "lucide-react";

interface SearchInputProps {
    value?: string;
    onSearch: (value: string | undefined) => void;
    placeholder?: string;
    /* Busca mientras se escribe (con espera) en vez de solo al pulsar Enter */
    live?: boolean;
    className?: string;
    autoFocus?: boolean;
}

const DEBOUNCE_MS = 350;

export default function SearchInput({ value = "", onSearch, placeholder = "Busca iPhone, Galaxy, MacBook…", live = false, className = "", autoFocus }: SearchInputProps) {
    const [text, setText] = useState(value);

    // Si cambia desde fuera (URL), sincroniza el campo
    useEffect(() => setText(value), [value]);

    // Espera a que el usuario deje de escribir: una petición por búsqueda, no por tecla
    useEffect(() => {
        if (!live || text.trim() === value) return;
        const t = setTimeout(() => onSearch(text.trim() || undefined), DEBOUNCE_MS);
        return () => clearTimeout(t);
    }, [text, live, value, onSearch]);

    const submit = (e: FormEvent) => {
        e.preventDefault();
        onSearch(text.trim() || undefined);
    };

    return (
        <form role="search" onSubmit={submit} className={`relative ${className}`}>
            <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
                type="search"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={placeholder}
                aria-label="Buscar productos"
                autoFocus={autoFocus}
                className="h-12 w-full rounded-full border border-gray-200 bg-white pl-11 pr-11 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
            />
            {text && (
                <button
                    type="button"
                    onClick={() => { setText(""); onSearch(undefined); }}
                    className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                    aria-label="Borrar búsqueda"
                >
                    <X size={16} />
                </button>
            )}
        </form>
    );
}
