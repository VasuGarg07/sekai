import { Link } from "react-router";
import { animePath } from "../shared/animePath";
import type { AnimeListItem } from "../shared/interfaces";
import { animeTitle, artStyle, durationLabel, formatLabel, joinFacts, NO_SYNOPSIS } from "../shared/labels";
import { WatchlistButton } from "../ui/WatchlistButton";
import { Score } from "../ui/Score";

interface QuickSearchItemProps {
    anime: AnimeListItem;
    onSelect: () => void;
}

export default function QuickSearchItem({ anime, onSelect }: QuickSearchItemProps) {
    return (
        <div
            style={artStyle(anime.color)}
            className="flex items-center rounded-xl pr-2 hover:bg-[linear-gradient(90deg,oklch(from_var(--c)_.42_.11_h),#ffffff0d)]"
        >
            <Link to={animePath(anime.id)} onClick={onSelect} className="flex min-w-0 flex-1 items-center gap-3.5 rounded-xl p-2">
                <img src={anime.image ?? ""} alt="" className="aspect-2/3 w-15 shrink-0 rounded-md object-cover" />
                <span className="min-w-0 text-sm text-neutral-300">
                    <strong className="block truncate text-base text-white">{animeTitle(anime)}</strong>
                    <span className="block">
                        <Score value={anime.score} />
                        {joinFacts(formatLabel(anime.type), anime.seasonYear, durationLabel(anime.duration))}
                    </span>
                    <span className="line-clamp-2">{anime.synopsis || NO_SYNOPSIS}</span>
                </span>
            </Link>
            <WatchlistButton anime={anime} variant="icon" className="shrink-0" />
        </div>
    );
}
