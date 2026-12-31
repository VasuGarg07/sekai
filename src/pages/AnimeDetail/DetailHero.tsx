import { CalendarClock, Play } from "../../ui/svgIcons";
import { Link } from "react-router";
import Fallback from "/default-banner.jpg";
import { useWatchlistEntry } from "../../hooks/useWatchlistEntry";
import type { AnimeDetail } from "../../shared/interfaces";
import { animeTitle } from "../../shared/labels";
import { formatAiringTime } from "../../shared/utilities";
import { WatchlistButton } from "../../ui/WatchlistButton";
import { WatchStatusSelect } from "../../ui/WatchStatusSelect";
import { Score } from "../../ui/Score";

const scrollToTrailer = () => {
    const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("trailer")?.scrollIntoView({ block: "center", behavior: reduceMotion ? "auto" : "smooth" });
};

export default function DetailHero({ anime }: { anime: AnimeDetail }) {
    const entry = useWatchlistEntry(anime.id);
    const title = animeTitle(anime);

    return (
        <>
            <div className="art-fade absolute inset-x-0 top-0 h-100 md:h-160">
                <img src={anime.bannerImage ?? Fallback} alt="" className="size-full object-cover" />
                <div className="absolute inset-0 bg-linear-to-r from-black/80 to-transparent to-65%" />
            </div>

            <div className="edge relative grid grid-cols-[120px_minmax(0,1fr)] items-start gap-4.5 pt-42.5 md:grid-cols-[270px_minmax(0,1fr)] md:items-end md:gap-9.5 md:pt-62.5">
                <div
                    data-light
                    className="poster tilt vt-poster col-start-1 row-start-1 shadow-[0_0_110px_oklch(from_var(--c)_.6_.18_h/.65),0_24px_40px_#000a]"
                >
                    {anime.image && <img src={anime.image} alt="" />}
                </div>

                <div className="contents md:grid md:content-center md:justify-items-start md:gap-3.5">
                    {anime.nextEpisode && (
                        <p className="col-span-full row-start-2 justify-self-start rounded-3xl bg-[oklch(from_var(--c)_.45_.14_h)] px-4 py-2 font-bold shadow-[0_0_34px_oklch(from_var(--c)_.6_.18_h/.7),inset_0_1px_#ffffff55] md:row-auto">
                            <CalendarClock className="mr-2 inline size-5 align-[-.2em]" aria-hidden="true" />
                            Episode {anime.nextEpisode.episode} airs {formatAiringTime(anime.nextEpisode.airingAt)}
                        </p>
                    )}

                    <h1 className="col-start-2 row-start-1 min-w-0 self-center text-[1.75rem] leading-[1.08] font-black tracking-tight wrap-anywhere md:col-auto md:row-auto md:text-[clamp(2.25rem,6vw,5.25rem)] md:leading-none">
                        {title}
                    </h1>

                    {anime.title_romaji && anime.title_romaji !== title && (
                        <p className="col-span-full text-lg text-neutral-300">{anime.title_romaji}</p>
                    )}

                    <p className="col-span-full empty:hidden"><Score value={anime.score} /></p>

                    {anime.genres.length > 0 && (
                        <ul className="col-span-full flex flex-wrap gap-2">
                            {anime.genres.map(genre => (
                                <li key={genre}>
                                    <Link to={`/genre/${encodeURIComponent(genre)}`} className="pill backdrop-blur-sm max-md:min-h-11">
                                        {genre}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    )}

                    <div className="col-span-full flex flex-wrap gap-2.5">
                        <WatchlistButton anime={anime} />
                        {entry && <WatchStatusSelect anime={anime} status={entry.watchStatus} className="min-h-11.5 w-auto" />}
                        {anime.trailer && (
                            <button type="button" onClick={scrollToTrailer} className="btn btn-secondary">
                                <Play className="size-5" aria-hidden="true" />
                                Trailer
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
