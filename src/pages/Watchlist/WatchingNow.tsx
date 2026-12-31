import { Link } from "react-router";
import { animePath } from "../../shared/animePath";
import type { AnimeWatchList } from "../../shared/interfaces";
import { animeTitle, artStyle } from "../../shared/labels";
import { WatchStatusSelect } from "../../ui/WatchStatusSelect";
import { RemoveButton } from "./RemoveButton";

export function WatchingNow({ items }: { items: AnimeWatchList[] }) {
    return (
        <div className="no-scrollbar bleed-x -mt-4 -mb-14 grid auto-cols-[250px] grid-flow-col gap-4 overflow-x-auto pt-4 pb-14 md:mb-0 md:pb-4 md:auto-cols-auto md:grid-flow-row md:grid-cols-2 md:overflow-visible lg:grid-cols-4">
            {items.map(anime => (
                <article key={anime.id} data-light style={artStyle(anime.color)} className="watch-ticket min-w-0 overflow-hidden rounded-xl">
                    <Link viewTransition to={animePath(anime.id)} className="block -outline-offset-3">
                        <span className="block aspect-video bg-neutral-900">
                            {(anime.banner ?? anime.image) && <img src={anime.banner ?? anime.image ?? undefined} alt="" className="size-full object-cover" />}
                        </span>
                        <strong className="mx-3.5 mt-3 mb-2.5 line-clamp-1">{animeTitle(anime)}</strong>
                    </Link>
                    <div className="flex gap-2 px-3.5 pb-3.5">
                        <WatchStatusSelect anime={anime} status={anime.watchStatus} className="min-w-0 flex-1" />
                        <RemoveButton anime={anime} />
                    </div>
                </article>
            ))}
        </div>
    );
}
