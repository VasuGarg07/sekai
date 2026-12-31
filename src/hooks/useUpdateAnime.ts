import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateWatchStatus } from "../shared/firestore";
import type { AnimeListItem, WatchStatus } from "../shared/interfaces";
import { animeTitle } from "../shared/labels";
import { useAppSelector } from "../store/reduxHooks";
import { toastService } from "../ui/toastService";
import { WATCH_STATUS_LABELS } from "../shared/constants";
import { applyWatchlistChange } from "./watchlistCache";

interface UpdateAnimeProps {
    anime: AnimeListItem;
    watchStatus: WatchStatus;
    previous: WatchStatus;
}

export function useUpdateAnime() {
    const userId = useAppSelector(state => state.auth.user?.uid);
    const queryClient = useQueryClient();

    const undo = async (anime: AnimeListItem, previous: WatchStatus) => {
        const result = await updateWatchStatus(anime, previous, userId);
        if (result.success) applyWatchlistChange(queryClient, userId, { id: anime.id, watchStatus: previous });
        else toastService.error("Couldn't undo that. Please change it again.");
    };

    return useMutation({
        mutationFn: async ({ anime, watchStatus }: UpdateAnimeProps) => updateWatchStatus(anime, watchStatus, userId),
        onSuccess: async (result, { anime, watchStatus, previous }) => {
            if (result.success) {
                toastService.success(
                    `${animeTitle(anime)} moved to ${WATCH_STATUS_LABELS[watchStatus]}.`,
                    { label: "Undo", onClick: () => undo(anime, previous) },
                );
                await applyWatchlistChange(queryClient, userId, { id: anime.id, watchStatus });
            } else if (result.reason === "not-logged-in") {
                toastService.info("Log in to manage your watchlist.");
            } else {
                toastService.error("Couldn't update the watch status. Please try again.");
            }
        },
        onError: () => {
            toastService.error("Something went wrong. Please try again.");
        },
    });
}
