import { useQuery } from "@tanstack/react-query";
import { fetchWatchlistCounts } from "../shared/firestore";
import { useAppSelector } from "../store/reduxHooks";

export function useWatchlistCounts() {
    const uid = useAppSelector(state => state.auth.user?.uid);

    return useQuery({
        queryKey: ["watchlist", uid, "counts"],
        queryFn: () => fetchWatchlistCounts(uid!),
        enabled: !!uid,
    }).data;
}
