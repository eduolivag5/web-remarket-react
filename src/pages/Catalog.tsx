import { useCallback, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import PageHeader from "../components/PageHeader";
import SellConditions from "../components/SellConditions";
import ProductBrowser from "../components/catalog/ProductBrowser";
import SearchInput from "../components/catalog/SearchInput";

export default function Catalog() {
    const [params, setParams] = useSearchParams();
    const search = params.get("search") ?? undefined;

    useEffect(() => {
        document.title = search ? `“${search}” | ReMarket` : "Catálogo reacondicionado | ReMarket";
    }, [search]);

    const onSearch = useCallback((value: string | undefined) => {
        setParams(prev => {
            const next = new URLSearchParams(prev);
            if (value) next.set("search", value); else next.delete("search");
            return next;
        }, { replace: true });
    }, [setParams]);

    return (
        <div className="space-y-8 md:space-y-10">
            <div className="space-y-6">
                <PageHeader
                    crumbs={[{ label: "Inicio", to: "/" }, { label: "Catálogo" }]}
                    title={search ? `Resultados para “${search}”` : "Todo el catálogo"}
                    description="Móviles, tablets y portátiles revisados por expertos. Filtra por precio, estado o capacidad y encuentra el tuyo."
                />
                <SearchInput value={search} onSearch={onSearch} live className="max-w-xl" />
            </div>
            <SellConditions />
            <ProductBrowser />
        </div>
    );
}
