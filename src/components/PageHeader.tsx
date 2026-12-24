import { Fragment, ReactNode } from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";

export interface Crumb {
    label: string;
    to?: string;
}

interface PageHeaderProps {
    crumbs: Crumb[];
    /* Admite formato (p. ej. una palabra resaltada) */
    title?: ReactNode;
    /* Muestra un placeholder del mismo tamaño que el título mientras carga */
    isLoading?: boolean;
    description?: ReactNode;
}

export default function PageHeader({ crumbs, title, isLoading = false, description }: PageHeaderProps) {
    return (
        <header className="space-y-4">
            <nav aria-label="Migas de pan">
                <ol className="flex flex-wrap items-center gap-1.5 text-sm text-gray-500">
                    {crumbs.map((crumb, i) => (
                        <Fragment key={`${crumb.label}-${i}`}>
                            {i > 0 && <ChevronRight size={14} className="text-gray-300" aria-hidden="true" />}
                            <li>
                                {crumb.to ? (
                                    <Link to={crumb.to} className="transition-colors duration-300 hover:text-gray-900">{crumb.label}</Link>
                                ) : (
                                    <span className="font-medium text-gray-900" aria-current="page">{crumb.label}</span>
                                )}
                            </li>
                        </Fragment>
                    ))}
                </ol>
            </nav>

            {title ? (
                <h1 className="heading-display">{title}</h1>
            ) : isLoading && (
                <div className="h-10 w-2/3 max-w-md animate-pulse rounded-xl bg-gray-200/70 md:h-12" />
            )}

            {description && <div className="max-w-2xl text-sm leading-relaxed text-gray-500 md:text-base">{description}</div>}
        </header>
    );
}
