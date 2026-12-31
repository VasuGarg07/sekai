import type { IconType } from "../../ui/svgIcons";
import type { ReactNode } from "react";

interface SectionLayoutProps {
    icon: IconType;
    title: string;
    description: string;
    children: ReactNode;
}

export const SectionLayout = ({ icon: Icon, title, description, children }: SectionLayoutProps) => (
    <section className="glass">
        <div data-light className="lit h-full rounded-2xl p-5 sm:p-6">
            <h2 className="flex items-center gap-2.5 text-xl font-bold">
                <Icon className="size-5.5 text-accent-400" aria-hidden="true" />
                {title}
            </h2>
            <p className="mt-1 mb-5 text-zinc-300">{description}</p>
            {children}
        </div>
    </section>
);
