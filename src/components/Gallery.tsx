import { useEffect, useState } from "react";
import { Carousel, CarouselApi, CarouselContent, CarouselItem } from "./ui/carousel";

interface GalleryItemType {
    src: string;
    title: string | undefined;
    tags: string[] | undefined;
}

interface GalleryProps {
    image_urls: GalleryItemType[]
    /* Prioriza la primera imagen (cuando la galería es lo primero que se ve) */
    priority?: boolean
}

export function Gallery({ image_urls, priority = false }: GalleryProps) {
    const [api, setApi] = useState<CarouselApi>();
    const [selected, setSelected] = useState(0);

    // Sincroniza la miniatura activa con la diapositiva visible
    useEffect(() => {
        if (!api) return;
        const onSelect = () => setSelected(api.selectedScrollSnap());
        onSelect();
        api.on("select", onSelect);
        api.on("reInit", onSelect);
        return () => {
            api.off("select", onSelect);
            api.off("reInit", onSelect);
        };
    }, [api]);

    return (
        <div className="space-y-3">
            <Carousel setApi={setApi} className="overflow-hidden rounded-2xl bg-gray-50 ring-1 ring-inset ring-gray-200/60">
                <CarouselContent className="ml-0">
                    {image_urls.map((image, index) => (
                        <CarouselItem key={`${image.src}-${index}`} className="pl-0">
                            <div className="relative aspect-square">
                                <img
                                    src={image.src}
                                    alt={image.title || `Imagen ${index + 1}`}
                                    loading={priority && index === 0 ? "eager" : "lazy"}
                                    fetchPriority={priority && index === 0 ? "high" : "auto"}
                                    decoding="async"
                                    className="h-full w-full object-contain p-6"
                                />

                                {(image.title || (image.tags && image.tags.length > 0)) && (
                                    <div className="absolute inset-x-0 bottom-0 space-y-2 bg-gradient-to-t from-black/60 to-transparent p-4">
                                        {image.title && <p className="text-xl font-bold text-white">{image.title}</p>}
                                        <div className="flex flex-wrap gap-1.5">
                                            {image.tags?.map((tag) => (
                                                <span key={tag} className="badge bg-white/90 text-gray-800">{tag}</span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </CarouselItem>
                    ))}
                </CarouselContent>
            </Carousel>

            {image_urls.length > 1 && (
                <div className="no-scrollbar flex gap-2 overflow-x-auto">
                    {image_urls.map((image, index) => (
                        <button
                            key={`thumb-${image.src}-${index}`}
                            type="button"
                            onClick={() => api?.scrollTo(index)}
                            aria-label={`Ver imagen ${index + 1}`}
                            aria-current={selected === index}
                            className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-gray-50 ring-2 ring-inset transition-shadow duration-300 ${
                                selected === index ? "ring-gray-900" : "ring-transparent hover:ring-gray-300"
                            }`}
                        >
                            <img src={image.src} alt="" loading="lazy" decoding="async" className="h-full w-full object-contain p-1.5" />
                        </button>
                    ))}
                </div>
            )}
        </div>
    )
}
