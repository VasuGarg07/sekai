import { useQuery } from "@tanstack/react-query";
import { fetchWatchlistEntry } from "../shared/firestore";
import { useAppSelector } from "../store/reduxHooks";
import { useWatchlistSet } from "./useWatchlistSet";

export function useWatchlistEntry(animeId: number) {
    const uid = useAppSelector(state => state.auth.user?.uid);
    const isSaved = useWatchlistSet().has(animeId);

    const { data } = useQuery({
        queryKey: ["watchlist", uid, "entry", animeId],
        queryFn: () => fetchWatchlistEntry(uid!, animeId),
        enabled: !!uid && isSaved,
    });

    return isSaved ? data ?? null : null;
}
