import { X } from "../../ui/svgIcons";
import { useRemoveAnime } from "../../hooks/useRemoveAnime";
import type { AnimeWatchList } from "../../shared/interfaces";
import { animeTitle } from "../../shared/labels";

export function RemoveButton({ anime, className = "" }: { anime: AnimeWatchList; className?: string }) {
    const { mutate, isPending } = useRemoveAnime();

    return (
        <button
            type="button"
            onClick={() => mutate(anime)}
            disabled={isPending}
            aria-label={`Remove ${animeTitle(anime)}`}
            className={`grid size-11 shrink-0 place-items-center rounded-full text-neutral-300 transition hover:bg-white/15 hover:text-white disabled:opacity-50 ${className}`}
        >
            <X className="size-5" aria-hidden="true" />
        </button>
    );
}
