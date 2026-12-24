import { ReactNode } from "react";
import { Product } from "../types";
import { Carrusel } from "./Carrusel";
import ProductItem from "./ProductItem";

interface ProductsListProps {
    items: Product[] | undefined;
    isLoading: boolean;
    title?: string;
    subtitle?: string;
    action?: ReactNode;
}

export default function ProductsList({ items, isLoading, title = "Sugerencias para ti", subtitle, action }: ProductsListProps) {
    return (
        <Carrusel
            title={title}
            subtitle={subtitle}
            action={action}
            format="full"
            itemsList={items ?? []}
            ElementToRender={ProductItem}
            isLoading={isLoading}
        />
    );
}
