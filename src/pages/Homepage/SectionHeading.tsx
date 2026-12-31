import { LIST_ICONS } from "../../ui/icons";
import { ChevronRight } from "../../ui/svgIcons";
import { Link } from "react-router";

interface SectionHeadingProps {
    title: string;
    path: string;
}

export default function SectionHeading({ title, path }: SectionHeadingProps) {
    const Icon = LIST_ICONS[path];

    return (
        <div className="edge flex items-center justify-between gap-4">
            <h2 className="flex items-center gap-2.5 text-2xl font-extrabold tracking-tight">
                <Icon className="size-6 text-accent-400" aria-hidden="true" />
                {title}
            </h2>
            <Link to={path} className="flex min-h-11 flex-none items-center text-[.9375rem] font-semibold text-[#b3b3b3] hover:text-white hover:underline">
                View all<span className="sr-only">: {title}</span>
                <ChevronRight className="size-4.5" aria-hidden="true" />
            </Link>
        </div>
    );
}
