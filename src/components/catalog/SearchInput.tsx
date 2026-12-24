import { FormEvent, KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { Search, X } from "lucide-react";
import { prefetchProductDetails } from "../../api/queries";
import { recordSearch } from "../../lib/account";
import { optionDomId, Suggestion, SuggestionsPanel, useSuggestions } from "./SearchSuggestions";

interface SearchInputProps {
    value?: string;
    onSearch: (value: string | undefined) => void;
    placeholder?: string;
    /* Busca mientras se escribe (con espera) en vez de solo al pulsar Enter */
    live?: boolean;
    /* Muestra un desplegable con sugerencias (productos, categorías, marcas y búsquedas recientes) */
    suggestions?: boolean;
    className?: string;
    autoFocus?: boolean;
}

const DEBOUNCE_MS = 350;

export default function SearchInput({
    value = "", onSearch, placeholder = "Busca iPhone, Galaxy, MacBook…", live = false, suggestions = false, className = "", autoFocus,
}: SearchInputProps) {
    const [text, setText] = useState(value);
    const [open, setOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(-1);
    const inputRef = useRef<HTMLInputElement>(null);
    const listId = useId();
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const { options, term, loading, noProducts } = useSuggestions(text, suggestions && open);
    const showPanel = suggestions && open && options.length > 0;

    // Si cambia desde fuera (URL), sincroniza el campo
    useEffect(() => setText(value), [value]);

    // Al cambiar lo escrito, ninguna opción queda marcada
    useEffect(() => setActiveIndex(-1), [term]);

    // Espera a que el usuario deje de escribir: una petición por búsqueda, no por tecla
    useEffect(() => {
        if (!live || text.trim() === value) return;
        const t = setTimeout(() => onSearch(text.trim() || undefined), DEBOUNCE_MS);
        return () => clearTimeout(t);
    }, [text, live, value, onSearch]);

    const close = () => {
        setOpen(false);
        setActiveIndex(-1);
    };

    const search = (t: string) => {
        const clean = t.trim();
        if (suggestions) recordSearch(clean);
        setText(clean);
        onSearch(clean || undefined);
        close();
        inputRef.current?.blur();
    };

    const choose = (option: Suggestion) => {
        switch (option.kind) {
            case "term":
            case "all":
                search(option.term);
                return;
            case "product":
                // No se guarda como búsqueda reciente: suele ser un texto a medio escribir ("iphone 1")
                navigate(`/products/details/${option.product.id}`);
                break;
            case "link":
                navigate(option.to);
                break;
        }
        // Ir a una ficha o categoría deja el campo como estaba en la URL
        setText(value);
        close();
        inputRef.current?.blur();
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (showPanel && activeIndex >= 0 && options[activeIndex]) choose(options[activeIndex]);
        else search(text);
    };

    const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (!suggestions) return;
        if (e.key === "Escape") {
            if (open) {
                e.preventDefault();
                close();
            }
            return;
        }
        if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
        e.preventDefault();
        if (!open) {
            setOpen(true);
            return;
        }
        const n = options.length;
        if (!n) return;
        const next = e.key === "ArrowDown"
            ? (activeIndex + 1) % n
            : (activeIndex <= 0 ? n - 1 : activeIndex - 1);
        setActiveIndex(next);
        document.getElementById(optionDomId(listId, options[next]))?.scrollIntoView({ block: "nearest" });
        if (options[next].kind === "product") prefetchProductDetails(queryClient, options[next].product.id);
    };

    const active = showPanel && activeIndex >= 0 ? options[activeIndex] : undefined;

    return (
        <form role="search" onSubmit={submit} className={`relative ${className}`}>
            <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
                ref={inputRef}
                type="search"
                value={text}
                onChange={(e) => { setText(e.target.value); if (suggestions) setOpen(true); }}
                onFocus={() => suggestions && setOpen(true)}
                onBlur={close}
                onKeyDown={onKeyDown}
                placeholder={placeholder}
                aria-label="Buscar productos"
                autoFocus={autoFocus}
                autoComplete="off"
                {...(suggestions && {
                    role: "combobox",
                    "aria-expanded": showPanel,
                    "aria-controls": listId,
                    "aria-autocomplete": "list" as const,
                    "aria-activedescendant": active ? optionDomId(listId, active) : undefined,
                })}
                className="h-12 w-full rounded-full border border-gray-200 bg-white pl-11 pr-11 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
            />
            {text && (
                <button
                    type="button"
                    // mousedown: evita que el campo pierda el foco (y se cierre el desplegable) antes del clic
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => { setText(""); if (!suggestions) onSearch(undefined); inputRef.current?.focus(); }}
                    className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                    aria-label="Borrar búsqueda"
                >
                    <X size={16} />
                </button>
            )}

            {suggestions && (
                <div
                    id={listId}
                    role="listbox"
                    aria-label="Sugerencias de búsqueda"
                    // El foco se queda en el campo: los clics en el desplegable no lo cierran antes de tiempo
                    onMouseDown={(e) => e.preventDefault()}
                    hidden={!showPanel}
                    className="absolute inset-x-0 top-full z-50 mt-2 max-h-[min(70vh,560px)] overflow-y-auto overscroll-contain rounded-2xl border border-gray-200 bg-white shadow-[0_16px_40px_-12px_rgba(15,23,42,0.25)]"
                >
                    {showPanel && (
                        <SuggestionsPanel
                            listId={listId}
                            options={options}
                            term={term}
                            loading={loading}
                            noProducts={noProducts}
                            activeIndex={activeIndex}
                            setActiveIndex={setActiveIndex}
                            onChoose={choose}
                            onPrefetch={(id) => prefetchProductDetails(queryClient, id)}
                        />
                    )}
                </div>
            )}
        </form>
    );
}
