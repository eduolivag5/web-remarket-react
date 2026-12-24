import { useState, useMemo, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { BatteryOption, Product } from "../types";
import { salesStatusQuery } from "../api/queries";
import { BatteryOptionsList, batteryPrices } from "../data";

export function useProductConfigurator(item: Product) {
    const { data: salesStatus } = useQuery(salesStatusQuery);

    const sortedItemPrices = useMemo(() => {
        // Mapa estado -> orden para no recorrer la lista en cada comparación
        const orderByStatus = new Map(salesStatus?.map(s => [s.estado, s.order]));
        return [...item.prices].sort((a, b) =>
            (orderByStatus.get(a.status) ?? Infinity) - (orderByStatus.get(b.status) ?? Infinity)
        );
    }, [item.prices, salesStatus]);

    // La condición vive en la URL (?estado=): se puede compartir y los precios de la cabecera la preseleccionan
    const [params, setParams] = useSearchParams();
    const statusParam = params.get("estado")?.toLowerCase();
    const selectedStatus =
        sortedItemPrices.find(p => p.status.toLowerCase() === statusParam)?.status ?? sortedItemPrices[0]?.status ?? '';
    const setSelectedStatus = useCallback((status: string) => {
        setParams(prev => {
            const next = new URLSearchParams(prev);
            next.set("estado", status);
            return next;
        }, { replace: true, preventScrollReset: true });
    }, [setParams]);
    const [selectedBattery, setSelectedBattery] = useState<BatteryOption>(BatteryOptionsList[0]);
    const [selectedStorage, setSelectedStorage] = useState<number>(item.storages[0]);
    const [selectedColor, setSelectedColor] = useState<string>(item.colors[0]);

    // Cálculo de precios adicionales
    const storagePrices = useMemo(() => {
        return item.storages.reduce<Record<number, number>>((acc, storage, index) => {
            acc[storage] = index * 30; 
            return acc;
        }, {});
    }, [item.storages]);

    const colorPrices = useMemo(() => {
        return item.colors.reduce<Record<string, number>>((acc, color, index) => {
            acc[color] = index * 10; 
            return acc;
        }, {});
    }, [item.colors]);

    // Precio base y precio final
    const basePrice = useMemo(() => {
        return sortedItemPrices.find(p => p.status === selectedStatus)?.price ?? 0;
    }, [sortedItemPrices, selectedStatus]);

    const finalPrice = useMemo(() => {
        const batteryExtra = batteryPrices[selectedBattery.title] || 0;
        const storageExtra = storagePrices[selectedStorage] || 0;
        const colorExtra = colorPrices[selectedColor] || 0;

        return basePrice + batteryExtra + storageExtra + colorExtra;
    }, [basePrice, selectedBattery, selectedStorage, selectedColor, storagePrices, colorPrices]);

    return {
        salesStatus,
        sortedItemPrices,
        selectedStatus,
        setSelectedStatus,
        selectedBattery,
        setSelectedBattery,
        selectedStorage,
        setSelectedStorage,
        selectedColor,
        setSelectedColor,
        storagePrices,
        colorPrices,
        finalPrice
    };
}
