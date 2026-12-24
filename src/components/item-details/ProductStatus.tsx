import { Dispatch, SetStateAction } from "react";
import { Gallery } from "../Gallery";
import { Product, StatusList } from "../../types";
import { formatPrice, goToStep } from "../../lib/utils";
import { ConfigStep, OptionCard } from "./ConfigStep";

interface ProductStatusProps {
    salesStatus: StatusList
    sortedItemPrices: Product["prices"]
    selectedStatus: string
    setSelectedStatus: Dispatch<SetStateAction<string>>
}

export default function ProductStatus({ salesStatus, sortedItemPrices, selectedStatus, setSelectedStatus }: ProductStatusProps) {
    const statusInfo = salesStatus.find((item) => item.estado === selectedStatus);
    const slug = selectedStatus.toLowerCase().replace(' ', '_');

    const handleSelect = (status: string) => {
        setSelectedStatus(status);
        goToStep("battery-options");
    };

    return (
        <ConfigStep
            id="product-status"
            step={1}
            title="Selecciona la condición"
            visual={
                <Gallery
                    image_urls={[
                        { src: `/status/${slug}_pantalla.avif`, title: "Pantalla", tags: statusInfo?.screenTags },
                        { src: `/status/${slug}_carcasa.avif`, title: "Carcasa", tags: statusInfo?.caseTags },
                    ]}
                />
            }
        >
            {statusInfo?.description && <p className="text-sm text-gray-500">{statusInfo.description}</p>}
            <div role="radiogroup" aria-label="Condición" className="grid gap-2 sm:grid-cols-2">
                {sortedItemPrices.map((status) => (
                    <OptionCard
                        key={status.status}
                        selected={selectedStatus.toLowerCase() === status.status.toLowerCase()}
                        onSelect={() => handleSelect(status.status)}
                        label={status.status}
                        aside={formatPrice(status.price)}
                    />
                ))}
            </div>
        </ConfigStep>
    );
}
