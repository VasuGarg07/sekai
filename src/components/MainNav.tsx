import { Bookmark, Compass, House, Trophy } from "../ui/svgIcons";
import { Link, useLocation } from "react-router";
import { navigationLinks } from "../shared/constants";

const LINKS = [
    { name: "Home", icon: House, path: "/", matches: ["/"] },
    { name: "Top lists", icon: Trophy, path: "/top-airing", matches: navigationLinks.map(link => link.path) },
    { name: "Explore", icon: Compass, path: "/explore", matches: ["/explore", "/search"] },
    { name: "Watchlist", icon: Bookmark, path: "/watchlist", matches: ["/watchlist"] },
];

export default function MainNav({ className = "" }: { className?: string }) {
    const { pathname } = useLocation();

    return (
        <nav aria-label="Main" className={`flex gap-1 ${className}`}>
            {LINKS.map(({ name, icon: Icon, path, matches }) => {
                const isActive = matches.includes(pathname);
                return (
                    <Link
                        key={path}
                        to={path}
                        viewTransition
                        aria-current={isActive ? "page" : undefined}
                        className="relative flex min-h-11 items-center gap-2 rounded-lg px-3 font-semibold text-neutral-400 hover:text-white aria-[current]:text-white
                            max-md:flex-1 max-md:flex-col max-md:justify-center max-md:gap-0.5 max-md:text-xs
                            aria-[current]:after:absolute aria-[current]:after:inset-x-3 aria-[current]:after:bottom-0.5 aria-[current]:after:h-0.75
                            aria-[current]:after:rounded-full aria-[current]:after:bg-accent-solid aria-[current]:after:shadow-[0_0_14px_var(--color-accent-solid)]
                            max-md:aria-[current]:after:hidden max-md:aria-[current]:[&_svg]:text-accent-400"
                    >
                        <Icon className="size-5.5 md:size-4.5" aria-hidden="true" />
                        {name}
                    </Link>
                );
            })}
        </nav>
    );
}
