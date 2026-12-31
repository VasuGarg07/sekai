import { memo, type ReactNode } from "react";
import { Link, useMatch, useViewTransitionState } from "react-router";
import { animePath } from "../shared/animePath";
import type { AnimeListItem } from "../shared/interfaces";
import { animeTitle, formatLabel, joinFacts, statusLabel } from "../shared/labels";
import { RankBadge } from "../ui/RankBadge";
import { WatchlistButton } from "../ui/WatchlistButton";
import AnimePreviewCard from "./AnimePreviewCard";
import { Score } from "../ui/Score";

interface AnimeGalleryCardProps {
    anime: AnimeListItem;
    rank?: number;
    children?: ReactNode;
}

function AnimeGalleryCard({ anime, rank, children }: AnimeGalleryCardProps) {
    const path = animePath(anime.id);
    const isOpening = useViewTransitionState(path);
    const isOnDetailsPage = useMatch("/anime/:id");

    return (
        <AnimePreviewCard anime={anime} className="tip-in relative min-w-0 hover:z-1 focus-within:z-1">
            <Link
                viewTransition
                to={path}
                tabIndex={-1}
                aria-hidden="true"
                data-light
                className={`poster tilt ${isOpening && !isOnDetailsPage ? "vt-poster" : ""}`}
            >
                {anime.image && <img src={anime.image} alt="" loading="lazy" />}
            </Link>
            <RankBadge rank={rank} />
            <WatchlistButton anime={anime} variant="icon" className="absolute top-2 right-2" />
            <h3 title={animeTitle(anime)} className="mt-2.5 truncate leading-snug font-bold text-white">
                <Link viewTransition to={path} className="hover:text-accent-400 focus-visible:-outline-offset-3">
                    {animeTitle(anime)}
                </Link>
            </h3>
            <p className="mt-0.5 truncate text-sm text-[#b3b3b3]">
                <Score value={anime.score} />{joinFacts(formatLabel(anime.type), statusLabel(anime.status))}
            </p>
            {children}
        </AnimePreviewCard>
    );
}

export default memo(AnimeGalleryCard);
