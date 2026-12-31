import { IconText } from "../../ui/IconText";
import { Calendar, Clapperboard, Clock, Flame, Globe, Heart, Radio, Tv } from "../../ui/svgIcons";
import type { AnimeDetail } from "../../shared/interfaces";
import { countryLabel, durationLabel, formatLabel, seasonText, statusLabel } from "../../shared/labels";

export default function DetailFacts({ anime }: { anime: AnimeDetail }) {
    const facts = [
        { name: "Type", icon: Tv, value: formatLabel(anime.type) },
        { name: "Status", icon: Radio, value: statusLabel(anime.status) },
        { name: "Season", icon: Calendar, value: seasonText(anime) },
        { name: "Episodes", icon: Clapperboard, value: anime.episodes },
        { name: "Length", icon: Clock, value: durationLabel(anime.duration) },
        { name: "Country", icon: Globe, value: countryLabel(anime.countryOfOrigin) },
        { name: "Popularity", icon: Flame, value: anime.popularity?.toLocaleString() },
        { name: "Favourites", icon: Heart, value: anime.favourites?.toLocaleString() },
    ].filter(({ value }) => value && value !== "0");

    if (facts.length === 0) return null;

    return (
        <div className="edge relative mt-8">
            <dl className="flex flex-wrap overflow-hidden rounded-[14px] bg-[linear-gradient(100deg,oklch(from_var(--c)_.38_.1_h/.8),#ffffff14)] shadow-[inset_0_1px_#ffffff38]">
                {facts.map(({ name, icon, value }) => (
                    <div key={name} className="grow basis-2/5 px-4 py-3 md:basis-28 md:px-5 md:py-4">
                        <dt className="text-sm text-neutral-300"><IconText icon={icon}>{name}</IconText></dt>
                        <dd className="text-lg font-bold">{value}</dd>
                    </div>
                ))}
            </dl>
        </div>
    );
}
