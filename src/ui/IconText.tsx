import type { IconType } from "./svgIcons";
import type { ReactNode } from "react";

interface IconTextProps {
    icon: IconType;
    children: ReactNode;
    className?: string;
}

export function IconText({ icon: Icon, children, className = "" }: IconTextProps) {
    if (!children) return null;
    return (
        <span className={`inline-flex items-baseline gap-1.5 ${className}`}>
            <Icon className="size-[1.1em] shrink-0 self-center opacity-75" aria-hidden="true" />
            {children}
        </span>
    );
}
