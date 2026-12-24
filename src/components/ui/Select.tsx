import { KeyboardEvent, ReactNode, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "../../lib/utils";

export interface SelectOption<T extends string> {
    value: T;
    label: string;
    icon?: ReactNode;
}

interface SelectProps<T extends string> {
    value: T;
    options: readonly SelectOption<T>[];
    onChange: (value: T) => void;
    /* Texto atenuado delante del valor dentro del botón (p. ej. "Ordenar por") */
    prefix?: string;
    /* Nombre accesible del control */
    label: string;
    align?: "start" | "end";
    className?: string;
}

/**
 * Desplegable propio con el estilo de la web.
 * Sigue el patrón ARIA "listbox": botón + lista de opciones, con soporte de
 * teclado (flechas, Inicio/Fin, Enter, Escape y búsqueda por la primera letra).
 */
export default function Select<T extends string>({
    value, options, onChange, prefix, label, align = "start", className,
}: SelectProps<T>) {
    const id = useId();
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState(0);
    const [dropUp, setDropUp] = useState(false);
    const rootRef = useRef<HTMLDivElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const listRef = useRef<HTMLUListElement>(null);

    const selectedIndex = Math.max(0, options.findIndex(o => o.value === value));
    const selected = options[selectedIndex];

    const openList = () => {
        setActive(selectedIndex);
        setOpen(true);
    };

    const close = (focusButton = true) => {
        setOpen(false);
        if (focusButton) buttonRef.current?.focus();
    };

    const choose = (index: number) => {
        const option = options[index];
        if (option && option.value !== value) onChange(option.value);
        close();
    };

    // Al abrir: foco en la lista y, si no cabe debajo, se abre hacia arriba
    useLayoutEffect(() => {
        if (!open || !listRef.current || !buttonRef.current) return;
        const trigger = buttonRef.current.getBoundingClientRect();
        const listHeight = listRef.current.offsetHeight;
        setDropUp(trigger.bottom + listHeight + 12 > window.innerHeight && trigger.top > listHeight + 12);
        listRef.current.focus({ preventScroll: true });
    }, [open]);

    // Cierra al hacer clic fuera
    useEffect(() => {
        if (!open) return;
        const onPointerDown = (e: PointerEvent) => {
            if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
        };
        document.addEventListener("pointerdown", onPointerDown);
        return () => document.removeEventListener("pointerdown", onPointerDown);
    }, [open]);

    const onButtonKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
        if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
            e.preventDefault();
            openList();
        }
    };

    const onListKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
        const last = options.length - 1;
        switch (e.key) {
            case "ArrowDown": e.preventDefault(); setActive(i => Math.min(last, i + 1)); break;
            case "ArrowUp": e.preventDefault(); setActive(i => Math.max(0, i - 1)); break;
            case "Home": e.preventDefault(); setActive(0); break;
            case "End": e.preventDefault(); setActive(last); break;
            case "Enter":
            case " ": e.preventDefault(); choose(active); break;
            case "Escape": e.preventDefault(); close(); break;
            case "Tab": close(false); break;
            default:
                // Salta a la siguiente opción que empieza por la letra pulsada
                if (e.key.length === 1) {
                    const key = e.key.toLowerCase();
                    const order = [...options.slice(active + 1), ...options.slice(0, active + 1)];
                    const match = order.find(o => o.label.toLowerCase().startsWith(key));
                    if (match) setActive(options.indexOf(match));
                }
        }
    };

    const optionId = (index: number) => `${id}-option-${index}`;

    return (
        <div ref={rootRef} className={cn("relative", className)}>
            <button
                ref={buttonRef}
                type="button"
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-controls={open ? `${id}-list` : undefined}
                aria-label={`${label}: ${selected?.label ?? ""}`}
                onClick={() => (open ? close() : openList())}
                onKeyDown={onButtonKeyDown}
                className={cn(
                    "flex h-11 w-full items-center gap-2 rounded-xl border bg-white pl-3.5 pr-3 text-left text-sm transition-[border-color,box-shadow] duration-150",
                    open
                        ? "border-gray-900 shadow-[0_0_0_1px_theme(colors.gray.900)]"
                        : "border-gray-200 hover:border-gray-400",
                )}
            >
                {prefix && <span className="hidden shrink-0 text-gray-500 sm:inline">{prefix}</span>}
                <span className="flex min-w-0 flex-1 items-center gap-2 font-semibold text-gray-900">
                    {selected?.icon && <span aria-hidden="true" className="shrink-0 text-gray-500">{selected.icon}</span>}
                    <span className="truncate">{selected?.label}</span>
                </span>
                <ChevronDown
                    size={16}
                    aria-hidden="true"
                    className={cn("shrink-0 text-gray-500 transition-transform duration-150", open && "rotate-180")}
                />
            </button>

            {open && (
                <ul
                    ref={listRef}
                    id={`${id}-list`}
                    role="listbox"
                    tabIndex={-1}
                    aria-label={label}
                    aria-activedescendant={optionId(active)}
                    onKeyDown={onListKeyDown}
                    className={cn(
                        "absolute z-40 min-w-full w-max max-w-[calc(100vw-2rem)] rounded-2xl border border-gray-200 bg-white p-1.5 shadow-card-hover outline-none",
                        "animate-in fade-in-0 zoom-in-95 duration-100",
                        align === "end" ? "right-0" : "left-0",
                        dropUp ? "bottom-full mb-2" : "top-full mt-2",
                        dropUp
                            ? (align === "end" ? "origin-bottom-right" : "origin-bottom-left")
                            : (align === "end" ? "origin-top-right" : "origin-top-left"),
                    )}
                >
                    {options.map((option, index) => {
                        const isSelected = index === selectedIndex;
                        return (
                            <li
                                key={option.value}
                                id={optionId(index)}
                                role="option"
                                aria-selected={isSelected}
                                onPointerMove={() => setActive(index)}
                                onClick={() => choose(index)}
                                className={cn(
                                    "flex cursor-pointer select-none items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors duration-100",
                                    index === active ? "bg-gray-100" : "",
                                    isSelected ? "font-semibold text-gray-900" : "text-gray-700",
                                )}
                            >
                                {option.icon && (
                                    <span aria-hidden="true" className={isSelected ? "text-gray-900" : "text-gray-400"}>
                                        {option.icon}
                                    </span>
                                )}
                                <span className="flex-1 whitespace-nowrap">{option.label}</span>
                                <span
                                    aria-hidden="true"
                                    className={cn(
                                        "flex h-5 w-5 shrink-0 items-center justify-center rounded-full",
                                        isSelected ? "bg-brand text-gray-900" : "invisible",
                                    )}
                                >
                                    <Check size={12} strokeWidth={3} />
                                </span>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}
