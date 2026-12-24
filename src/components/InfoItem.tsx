export const InfoItem = ({ Icon, title, subtitle }: { Icon: React.ElementType, title: string, subtitle?: string }) => (
    <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-50 text-gray-700 [&_svg]:h-5 [&_svg]:w-5">
            <Icon />
        </span>
        <div className="pt-0.5">
            <p className="text-sm font-semibold text-gray-900">{title}</p>
            {subtitle && <p className="text-xs leading-relaxed text-gray-500">{subtitle}</p>}
        </div>
    </div>
);
