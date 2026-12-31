import { IconText } from "../ui/IconText";
import { Clapperboard, Clock, Tv } from "../ui/svgIcons";
import { Link } from "react-router";
import { animePath } from "../shared/animePath";
import type { AnimeListItem } from "../shared/interfaces";
import { animeTitle, durationLabel, episodesLabel, formatLabel } from "../shared/labels";

export function ShowcaseItem({ anime }: { anime: AnimeListItem }) {
    return (
        <li>
            <Link viewTransition to={animePath(anime.id)} className="group grid gap-2 rounded-md">
                <img
                    src={anime.image ?? undefined}
                    alt=""
                    loading="lazy"
                    className="aspect-16/10 w-full rounded-md bg-neutral-800 object-cover object-[50%_25%] transition duration-350
                        group-hover:-translate-y-1.25 group-hover:scale-103 group-hover:shadow-[0_18px_34px_#000c]
                        group-focus-visible:-translate-y-1.25 group-focus-visible:scale-103"
                />
                <span>
                    <span className="line-clamp-2 leading-tight font-bold group-hover:text-accent-400">{animeTitle(anime)}</span>
                    <span className="flex flex-wrap gap-x-3 text-sm text-[#b3b3b3]">
                        <IconText icon={Tv}>{formatLabel(anime.type)}</IconText>
                        <IconText icon={Clock}>{durationLabel(anime.duration)}</IconText>
                        <IconText icon={Clapperboard}>{episodesLabel(anime.episodes)}</IconText>
                    </span>
                </span>
            </Link>
        </li>
    );
}
