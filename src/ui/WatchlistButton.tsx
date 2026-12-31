import { Check, Loader2, Plus } from "./svgIcons";
import { useSaveAnime } from "../hooks/useSaveAnime";
import { useRemoveAnime } from "../hooks/useRemoveAnime";
import { useWatchlistSet } from "../hooks/useWatchlistSet";
import type { AnimeListItem } from "../shared/interfaces";
import { animeTitle } from "../shared/labels";

interface WatchlistButtonProps {
    anime: AnimeListItem;
    variant?: "solid" | "icon";
    className?: string;
}

export function WatchlistButton({ anime, variant = "solid", className = "" }: WatchlistButtonProps) {
    const save = useSaveAnime();
    const remove = useRemoveAnime();
    const isSaved = useWatchlistSet().has(anime.id);
    const isPending = save.isPending || remove.isPending;

    const Icon = isPending ? Loader2 : isSaved ? Check : Plus;
    const icon = <Icon className={`size-5 ${isPending ? "animate-spin" : ""}`} aria-hidden="true" />;
    const toggle = () => (isSaved ? remove : save).mutate(anime);

    if (variant === "icon") {
        return (
            <button
                type="button"
                onClick={toggle}
                disabled={isPending}
                aria-pressed={isSaved}
                aria-label={`${animeTitle(anime)}: ${isSaved ? "remove from" : "add to"} watchlist`}
                className={`grid size-11 place-items-center rounded-lg text-white transition active:scale-90 ${isSaved ? "bg-accent-solid" : "bg-black/70 hover:bg-black"} ${className}`}
            >
                {icon}
            </button>
        );
    }

    return (
        <button
            type="button"
            onClick={toggle}
            disabled={isPending}
            aria-pressed={isSaved}
            className={`btn ${isSaved ? "btn-secondary" : "btn-primary"} ${className}`}
        >
            {icon}
            {isSaved ? "In watchlist" : "Add to watchlist"}
        </button>
    );
}
