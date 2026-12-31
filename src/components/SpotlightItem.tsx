import { IconText } from "../ui/IconText";
import { Calendar, Clapperboard, Clock, Info, Tv } from "../ui/svgIcons";
import { Link } from "react-router";
import { animePath } from "../shared/animePath";
import type { AnimeListItem } from "../shared/interfaces";
import { animeTitle, artStyle, durationLabel, episodesLabel, formatLabel, NO_SYNOPSIS } from "../shared/labels";
import { WatchlistButton } from "../ui/WatchlistButton";
import fallbackBanner from "/default-banner.jpg";
import { Score } from "../ui/Score";

interface SpotlightItemProps {
    anime: AnimeListItem;
    isCurrent: boolean;
    className: string;
}

const SpotlightItem = ({ anime, isCurrent, className }: SpotlightItemProps) => (
    <div
        inert={!isCurrent}
        style={artStyle(anime.color)}
        className={`edge relative grid min-w-0 content-end pt-24 pb-40 [grid-area:1/1] ${className}`}
    >
        <div className="slide-art art-fade absolute inset-0 overflow-hidden">
            <img src={anime.banner ?? fallbackBanner} alt="" draggable={false} className="size-full object-cover" />
            <div className="absolute inset-0 bg-linear-to-r from-black/80 to-transparent to-65%" />
        </div>

        <div className="relative grid max-w-165 justify-items-start gap-3.5">
            <h1 className="line-clamp-3 pb-1 text-[clamp(2.125rem,5vw,4.25rem)] leading-none font-black tracking-tight">
                <Link
                    viewTransition
                    to={animePath(anime.id)}
                    className="hover:underline hover:decoration-4 hover:underline-offset-8"
                >
                    {animeTitle(anime)}
                </Link>
            </h1>
            <p className="flex flex-wrap items-center gap-x-4 gap-y-1 font-semibold">
                <Score value={anime.score} />
                <IconText icon={Tv}>{formatLabel(anime.type)}</IconText>
                <IconText icon={Clock}>{durationLabel(anime.duration)}</IconText>
                <IconText icon={Clapperboard}>{episodesLabel(anime.episodes)}</IconText>
                <IconText icon={Calendar}>{anime.startDateText}</IconText>
            </p>
            <p className="line-clamp-3 max-w-[68ch] leading-relaxed">{anime.synopsis || NO_SYNOPSIS}</p>
            <div className="flex flex-wrap gap-3">
                <WatchlistButton anime={anime} />
                <Link viewTransition to={animePath(anime.id)} className="btn btn-secondary"><Info className="size-5" aria-hidden="true" />Details</Link>
            </div>
        </div>
    </div>
);

export default SpotlightItem;
