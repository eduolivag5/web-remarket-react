import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Formateadores creados una sola vez (crear Intl.NumberFormat en cada render es costoso)
const eurInteger = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 0 })
const eurDecimal = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", minimumFractionDigits: 2 })

/** Precio en euros con formato español: "299 €" o "299,90 €" */
export function formatPrice(value: number) {
  return Number.isInteger(value) ? eurInteger.format(value) : eurDecimal.format(value)
}

/** Desplaza suavemente hasta un elemento por su id (p. ej. el siguiente paso del configurador) */
export function goToStep(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" })
}
