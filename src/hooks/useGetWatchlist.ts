import { keepPreviousData, useInfiniteQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import type { QueryDocumentSnapshot } from "firebase/firestore";
import { useMemo } from "react";
import { fetchEntireWatchList, fetchUserWatchList, fetchWatchlistByStatus, type StoredWatchlistDoc } from "../shared/firestore";
import type { WatchStatus } from "../shared/interfaces";
import { animeTitle } from "../shared/labels";
import { hydrateWatchlist } from "../shared/watchlistHydration";
import { useAppSelector } from "../store/reduxHooks";

const CHUNK_SIZE = 24;

export type WatchlistTab = "all" | WatchStatus;
export type WatchlistSort = "added" | "oldest" | "title";

export interface WatchlistFilters {
    tab: WatchlistTab;
    search: string;
    sort: WatchlistSort;
}

const COMPARE: Record<WatchlistSort, (a: StoredWatchlistDoc, b: StoredWatchlistDoc) => number> = {
    added: (a, b) => b.addedAt - a.addedAt,
    oldest: (a, b) => a.addedAt - b.addedAt,
    title: (a, b) => animeTitle(a).localeCompare(animeTitle(b)),
};

async function fetchFilteredChunk(queryClient: QueryClient, uid: string, { tab, search, sort }: WatchlistFilters, start: number) {
    const entries = await queryClient.fetchQuery({
        queryKey: ["watchlist", uid, "entries", tab],
        queryFn: () => tab === "all" ? fetchEntireWatchList(uid) : fetchWatchlistByStatus(uid, tab),
    });
    const term = search.toLowerCase();
    const matches = entries
        .filter(entry => [entry.title_english, entry.title_romaji].some(title => (title ?? "").toLowerCase().includes(term)))
        .sort(COMPARE[sort]);
    const end = start + CHUNK_SIZE;
    return { data: matches.slice(start, end), next: end < matches.length ? end : null };
}

async function fetchNewestChunk(uid: string, after?: QueryDocumentSnapshot) {
    const { data, lastDoc } = await fetchUserWatchList(uid, after);
    return { data, next: lastDoc };
}

export function useGetWatchlist(filters: WatchlistFilters, enabled = true) {
    const uid = useAppSelector(state => state.auth.user?.uid);
    const queryClient = useQueryClient();
    const { tab, search, sort } = filters;
    const isDefault = tab === "all" && !search && sort === "added";

    const query = useInfiniteQuery({
        queryKey: ["watchlist", uid, "items", tab, search, sort],
        queryFn: async ({ pageParam }) => {
            const { data, next } = isDefault
                ? await fetchNewestChunk(uid!, pageParam as QueryDocumentSnapshot | undefined)
                : await fetchFilteredChunk(queryClient, uid!, filters, (pageParam as number | undefined) ?? 0);
            return { ...await hydrateWatchlist(data), next };
        },
        initialPageParam: undefined as QueryDocumentSnapshot | number | undefined,
        getNextPageParam: (lastPage) => lastPage.next,
        placeholderData: keepPreviousData,
        enabled: enabled && !!uid,
    });

    const pages = query.data?.pages;
    const items = useMemo(() => pages?.flatMap(page => page.items) ?? [], [pages]);

    return { ...query, items, refreshFailed: pages?.some(page => page.refreshFailed) ?? false };
}
