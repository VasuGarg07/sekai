import { memo } from "react";
import AnimeGalleryCard from "../../components/AnimeGalleryCard";
import type { AnimeWatchList } from "../../shared/interfaces";
import { WatchStatusSelect } from "../../ui/WatchStatusSelect";

function WatchlistGrid({ items }: { items: AnimeWatchList[] }) {
    return (
        <div className="grid grid-cols-2 gap-x-4.5 gap-y-7 md:grid-cols-4 lg:grid-cols-6">
            {items.map(anime => (
                <AnimeGalleryCard key={anime.id} anime={anime}>
                    <WatchStatusSelect anime={anime} status={anime.watchStatus} className="mt-2" />
                </AnimeGalleryCard>
            ))}
        </div>
    );
}

export default memo(WatchlistGrid);
