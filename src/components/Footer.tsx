import { IconText } from "../ui/IconText";
import { LIST_ICONS } from "../ui/icons";
import { Compass } from "../ui/svgIcons";
import { Link } from "react-router";
import { navigationLinks } from "../shared/constants";
import Logo from '/logo_white.png';

const socialLinks = [
    { icon: '/icons/x.svg', label: 'X (formerly Twitter)', href: 'https://x.com/_vasugarg_' },
    { icon: '/icons/github.svg', label: 'GitHub', href: 'https://github.com/VasuGarg07' },
    { icon: '/icons/instagram.svg', label: 'Instagram', href: 'https://www.instagram.com/_.vasugarg.07._' },
    { icon: '/icons/portfolio.svg', label: 'Portfolio', href: 'https://vasu-garg.vercel.app/' },
];

const Footer = () => (
    <footer className="edge py-10 text-neutral-300">
        <div className="mb-7 flex flex-col justify-between gap-8 md:flex-row">
            <div className="max-w-md space-y-4">
                <Link to="/" className="inline-flex items-center gap-2 text-xl font-extrabold text-white">
                    <img src={Logo} alt="" className="size-9 object-contain" />
                    Sekai
                </Link>
                <p>
                    Your ultimate destination for anime discovery. Explore thousands of titles,
                    get personalized recommendations, and stay updated with the latest releases.
                </p>
                <div className="flex gap-2.5">
                    {socialLinks.map(({ icon, label, href }) => (
                        <a
                            key={label}
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={label}
                            className="grid size-11 place-items-center rounded-full bg-white/10 transition hover:-translate-y-0.5 hover:bg-white/20"
                        >
                            <img src={icon} alt="" className="size-4.5" />
                        </a>
                    ))}
                </div>
            </div>

            <nav aria-label="Quick links" className="grid grid-cols-2 content-start gap-x-10">
                <h2 className="col-span-2 mb-1 font-bold text-white">Quick links</h2>
                {[...navigationLinks, { name: "Explore", path: "/explore" }].map(({ name, path }) => (
                    <Link key={path} to={path} className="py-2 hover:text-white"><IconText icon={LIST_ICONS[path] ?? Compass}>{name}</IconText></Link>
                ))}
            </nav>
        </div>

        <p className="text-sm">
            © {new Date().getFullYear()} Sekai. All rights reserved. Anime data and images come from{" "}
            <a href="https://anilist.co" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-white">AniList</a>.
            Sekai is a fan project and isn't affiliated with AniList or any studio. All titles and artwork belong to their respective owners.
        </p>
    </footer>
);

export default Footer;
