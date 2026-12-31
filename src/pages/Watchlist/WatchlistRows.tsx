import { memo } from "react";
import { Link } from "react-router";
import { animePath } from "../../shared/animePath";
import type { AnimeWatchList } from "../../shared/interfaces";
import { animeTitle, artStyle, episodesLabel, formatLabel, joinFacts, NO_SYNOPSIS, seasonText, statusLabel } from "../../shared/labels";
import { WatchStatusSelect } from "../../ui/WatchStatusSelect";
import { RemoveButton } from "./RemoveButton";
import { Score } from "../../ui/Score";

function WatchlistRows({ items }: { items: AnimeWatchList[] }) {
    return (
        <ul className="grid gap-1.5">
            {items.map(anime => (
                <li
                    key={anime.id}
                    data-light
                    style={artStyle(anime.color)}
                    className="watch-row grid grid-cols-[54px_minmax(0,1fr)_44px] items-center gap-x-3.5 gap-y-1.5 rounded-xl p-2 text-sm text-neutral-400 md:grid-cols-[54px_minmax(0,1fr)_60px_160px_44px] lg:grid-cols-[54px_minmax(0,1.6fr)_minmax(0,1fr)_70px_170px_44px] lg:gap-x-4.5"
                >
                    <Link
                        viewTransition
                        to={animePath(anime.id)}
                        tabIndex={-1}
                        aria-hidden="true"
                        className="row-span-2 block aspect-3/4 overflow-hidden rounded-md bg-neutral-900 shadow-lg md:row-span-1"
                    >
                        {anime.image && <img src={anime.image} alt="" loading="lazy" className="size-full object-cover" />}
                    </Link>
                    <div className="min-w-0">
                        <Link viewTransition to={animePath(anime.id)} className="text-[1.0625rem] font-bold text-white hover:underline">
                            {animeTitle(anime)}
                        </Link>
                        <p className="hidden flex-wrap gap-x-2.5 md:flex">
                            {anime.genres.map(genre => (
                                <Link key={genre} viewTransition to={`/genre/${encodeURIComponent(genre)}`} className="text-neutral-300 hover:text-white hover:underline">
                                    {genre}
                                </Link>
                            ))}
                        </p>
                        <p className="hidden md:line-clamp-1">{anime.synopsis || NO_SYNOPSIS}</p>
                    </div>
                    <p className="hidden min-w-0 lg:block">
                        {joinFacts(formatLabel(anime.type), episodesLabel(anime.episodes), seasonText(anime) || anime.startDateText, statusLabel(anime.status))}
                    </p>
                    <p className="hidden md:block"><Score value={anime.score} /></p>
                    <WatchStatusSelect anime={anime} status={anime.watchStatus} className="[grid-area:2/2] md:[grid-area:auto]" />
                    <RemoveButton anime={anime} className="[grid-area:1/3/3] md:[grid-area:auto]" />
                </li>
            ))}
        </ul>
    );
}

export default memo(WatchlistRows);
