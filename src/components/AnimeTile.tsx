import { memo } from "react";
import { Link } from "react-router";
import { animePath } from "../shared/animePath";
import type { AnimeListItem } from "../shared/interfaces";
import { animeTitle, artStyle, episodesLabel, formatLabel, joinFacts, NO_SYNOPSIS, seasonText, statusLabel } from "../shared/labels";
import { RankBadge } from "../ui/RankBadge";
import { WatchlistButton } from "../ui/WatchlistButton";
import { Score } from "../ui/Score";

interface AnimeTileProps {
    anime: AnimeListItem;
    rank?: number;
}

function AnimeTile({ anime, rank }: AnimeTileProps) {
    const path = animePath(anime.id);
    const season = seasonText(anime);

    return (
        <article
            data-light
            style={artStyle(anime.color)}
            className="lit-color relative grid grid-cols-[116px_minmax(0,1fr)] overflow-hidden rounded-2xl text-white md:grid-cols-[140px_minmax(0,1fr)] xl:grid-cols-[170px_minmax(0,1fr)]"
        >
            <RankBadge rank={rank} />
            <Link viewTransition to={path} tabIndex={-1} aria-hidden="true" className="relative min-h-58 md:min-h-65">
                {anime.image && <img src={anime.image} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />}
                {season && (
                    <span className="absolute inset-x-0 bottom-0 bg-linear-to-b from-transparent to-black/85 px-3 pt-7 pb-2.5 text-sm font-bold">
                        {season}
                    </span>
                )}
            </Link>

            <div className="grid content-start justify-items-start gap-2 p-3.5 md:p-4.5">
                <h3 className="text-[19px] leading-tight font-bold wrap-anywhere">
                    <Link viewTransition to={path} className="hover:underline">{animeTitle(anime)}</Link>
                </h3>
                <p className="text-sm text-[#ddd]">
                    <Score value={anime.score} />{joinFacts(formatLabel(anime.type), episodesLabel(anime.episodes), statusLabel(anime.status))}
                </p>
                <div className="flex flex-wrap gap-x-2.5 text-sm text-[#d8d8d8]">
                    {anime.genres?.map(genre => (
                        <Link key={genre} to={`/genre/${encodeURIComponent(genre)}`} className="hover:text-white hover:underline max-md:py-1.5">
                            {genre}
                        </Link>
                    ))}
                </div>
                <p className="line-clamp-3 text-[15px] text-[#ddd]">{anime.synopsis || NO_SYNOPSIS}</p>
                <WatchlistButton anime={anime} className="max-md:px-3" />
            </div>
        </article>
    );
}

export default memo(AnimeTile);
