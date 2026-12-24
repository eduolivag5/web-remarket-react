/* Datos compartidos por los pasos del configurador y el resumen final */

export interface BatteryInfo {
    capacity: number;
    capacityLabel: string;
    isNew: boolean;
}

/* Lo que garantiza cada batería (por título, como en los datos) */
const BATTERY_INFO: Record<string, BatteryInfo> = {
    "Batería estándar": { capacity: 85, capacityLabel: "mín. 85 %", isNew: false },
    "Batería nueva": { capacity: 100, capacityLabel: "100 %", isNew: true },
};

export function batteryInfo(title: string): BatteryInfo {
    return BATTERY_INFO[title] ?? { capacity: 85, capacityLabel: "mín. 85 %", isNew: false };
}

/* Para qué da cada capacidad (orientativo) */
export function usageHint(gb: number) {
    if (gb < 64) return "Lo esencial";
    if (gb < 128) return "Uso básico";
    if (gb < 256) return "Uso diario";
    if (gb < 512) return "Fotos y vídeos";
    if (gb < 1000) return "Mucho contenido";
    return "Sin preocuparte";
}

/*
 * Estimación de lo que cabe: ~10 % para el sistema, foto ≈ 4 MB,
 * vídeo 4K ≈ 350 MB/min, app ≈ 250 MB. Redondeado a 2 cifras significativas.
 */
const round2 = (n: number) => {
    if (n < 10) return Math.round(n * 10) / 10;
    const p = Math.pow(10, Math.floor(Math.log10(n)) - 1);
    return Math.round(n / p) * p;
};
const nf = new Intl.NumberFormat("es-ES");

export function storageEstimates(gb: number) {
    const mb = gb * 1000 * 0.9;
    return {
        photos: nf.format(round2(mb / 4)),
        videoHours: nf.format(round2(mb / 350 / 60)),
        apps: nf.format(round2(mb / 250)),
    };
}
