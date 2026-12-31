import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteAnimeFromWatchlist, fetchWatchlistEntry, saveAnimeToWatchlist } from "../shared/firestore";
import type { AnimeListItem, WatchlistEntry } from "../shared/interfaces";
import { animeTitle } from "../shared/labels";
import { useAppSelector } from "../store/reduxHooks";
import { toastService } from "../ui/toastService";
import { updateCachedWatchlistIds } from "./useWatchlistSet";
import { applyWatchlistChange } from "./watchlistCache";

export function useRemoveAnime() {
    const userId = useAppSelector(state => state.auth.user?.uid);
    const queryClient = useQueryClient();

    const restore = async (anime: AnimeListItem, entry: WatchlistEntry) => {
        const result = await saveAnimeToWatchlist(anime, userId, entry.watchStatus, entry.addedAt);
        if (!result.success) {
            toastService.error("Couldn't undo that. Please add it again.");
            return;
        }
        updateCachedWatchlistIds(queryClient, userId, { add: anime.id });
        applyWatchlistChange(queryClient, userId, { saved: result.item });
    };

    return useMutation({
        mutationFn: async (anime: AnimeListItem) => {
            const entry = userId ? await fetchWatchlistEntry(userId, anime.id) : null;
            return { entry, result: await deleteAnimeFromWatchlist(anime, userId) };
        },
        onSuccess: ({ entry, result }, anime) => {
            if (result.success) {
                updateCachedWatchlistIds(queryClient, userId, { remove: anime.id });
                applyWatchlistChange(queryClient, userId, { removed: anime.id });
                toastService.success(
                    `${animeTitle(anime)} removed from watchlist.`,
                    entry ? { label: "Undo", onClick: () => restore(anime, entry) } : undefined,
                );
            } else if (result.reason === "not-logged-in") {
                toastService.info("Log in to manage your watchlist.");
            } else {
                toastService.error("Couldn't remove it from your watchlist. Please try again.");
            }
        },
        onError: () => {
            toastService.error("Something went wrong. Please try again.");
        },
    });
}
