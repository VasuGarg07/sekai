import type { QueryClient } from "@tanstack/react-query";
import type { StoredWatchlistDoc } from "../shared/firestore";
import type { WatchlistEntry, WatchStatus } from "../shared/interfaces";

type Change = { saved: WatchlistEntry } | { removed: number } | { id: number; watchStatus: WatchStatus };

export function applyWatchlistChange(queryClient: QueryClient, uid: string | undefined, change: Change) {
    const lists = queryClient.getQueriesData<StoredWatchlistDoc[]>({ queryKey: ["watchlist", uid, "entries"] });
    const id = "saved" in change ? change.saved.id : "removed" in change ? change.removed : change.id;
    const known = lists.flatMap(([, entries]) => entries ?? []).find(entry => entry.id === id);
    const next = "saved" in change ? change.saved
        : "watchStatus" in change && known ? { ...known, watchStatus: change.watchStatus }
            : null;

    for (const [key, entries] of lists) {
        const tab = key[3];
        const isTarget = "watchStatus" in change && tab === change.watchStatus;
        if (isTarget && !next) {
            queryClient.removeQueries({ queryKey: key, exact: true });
        } else if (entries) {
            const others = entries.filter(entry => entry.id !== id);
            queryClient.setQueryData(key, next && (tab === "all" || tab === next.watchStatus) ? [...others, next] : others);
        }
    }

    return queryClient.invalidateQueries({
        queryKey: ["watchlist", uid],
        predicate: ({ queryKey }) => queryKey[2] !== "entries",
    });
}
