import type { AnimeListItem } from "../shared/interfaces";
import AnimeGalleryCard from "./AnimeGalleryCard";
import AnimeTile from "./AnimeTile";

interface AnimeGalleryProps {
    tileView: boolean;
    data: AnimeListItem[];
    columnsClassName?: string;
    firstRank?: number;
}

export default function AnimeGallery({
    tileView,
    data,
    columnsClassName = "grid-cols-2 md:grid-cols-4 lg:grid-cols-6",
    firstRank,
}: AnimeGalleryProps) {
    const rankOf = (index: number) => firstRank && firstRank + index;

    if (tileView) {
        return (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,460px),1fr))] gap-4.5">
                {data.map((anime, i) => <AnimeTile key={anime.id} anime={anime} rank={rankOf(i)} />)}
            </div>
        );
    }

    return (
        <div className={`grid gap-x-3.5 gap-y-5 md:gap-x-4.5 md:gap-y-7 ${columnsClassName}`}>
            {data.map((anime, i) => <AnimeGalleryCard key={anime.id} anime={anime} rank={rankOf(i)} />)}
        </div>
    );
}
