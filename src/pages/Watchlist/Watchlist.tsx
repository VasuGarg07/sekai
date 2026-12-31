import { IconText } from "../../ui/IconText";
import { WATCH_STATUS_ICONS } from "../../ui/icons";
import { CirclePlay, Compass, LayoutGrid, Library, List, Search, Table2 } from "../../ui/svgIcons";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { useGetWatchlist, type WatchlistFilters, type WatchlistSort, type WatchlistTab } from "../../hooks/useGetWatchlist";
import { usePageColor } from "../../hooks/usePageColor";
import { useWatchlistCounts } from "../../hooks/useWatchlistCounts";
import { useWatchlistSet } from "../../hooks/useWatchlistSet";
import { WATCH_STATUS_LABELS } from "../../shared/constants";
import EmptyState from "../../ui/EmptyState";
import ErrorState from "../../ui/ErrorState";
import LoadingState from "../../ui/LoadingState";
import { toastService } from "../../ui/toastService";
import { LoadMore } from "./LoadMore";
import { WatchingNow } from "./WatchingNow";
import "./Watchlist.css";
import { WatchlistBanner } from "./WatchlistBanner";
import WatchlistGrid from "./WatchlistGrid";
import WatchlistRows from "./WatchlistRows";
import WatchlistTable from "./WatchlistTable";

const VIEWS = { list: "List", grid: "Grid", table: "Table" };
const VIEW_ICONS = { list: List, grid: LayoutGrid, table: Table2 };
type View = keyof typeof VIEWS;
const VIEW_KEY = "sekai-watchlist-view";

const TABS = Object.entries({ all: "All", ...WATCH_STATUS_LABELS }) as [WatchlistTab, string][];
const SORTS: Record<WatchlistSort, string> = { added: "Recently added", oldest: "Oldest first", title: "Title A to Z" };
const WATCHING: WatchlistFilters = { tab: "watching", search: "", sort: "added" };
const SEARCH_DELAY_MS = 350;

const readView = (): View => {
    try {
        const saved = localStorage.getItem(VIEW_KEY);
        return saved === "grid" || saved === "table" ? saved : "list";
    } catch {
        return "list";
    }
};

const saveView = (view: View) => {
    try {
        localStorage.setItem(VIEW_KEY, view);
    } catch {
        return;
    }
};

export default function Watchlist() {
    const [view, setView] = useState(readView);
    const [tab, setTab] = useState<WatchlistTab>("all");
    const [sort, setSort] = useState<WatchlistSort>("added");
    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");

    useEffect(() => {
        const timer = setTimeout(() => setSearch(searchInput.trim()), SEARCH_DELAY_MS);
        return () => clearTimeout(timer);
    }, [searchInput]);

    const total = useWatchlistSet().size;
    const counts = useWatchlistCounts();
    const showsWatchingNow = view === "list" && tab === "all" && !search;
    const list = useGetWatchlist({ tab, search, sort });
    const watching = useGetWatchlist(WATCHING, showsWatchingNow);
    const watchingItems = showsWatchingNow ? watching.items : [];

    const hidesWatching = showsWatchingNow && watching.isSuccess;
    const items = useMemo(
        () => hidesWatching ? list.items.filter(anime => anime.watchStatus !== "watching") : list.items,
        [hidesWatching, list.items],
    );

    const isLoading = list.isPending || (showsWatchingNow && watching.isLoading) || (list.isPlaceholderData && !items.length);
    const isEmpty = !items.length && !watchingItems.length && !list.hasNextPage;

    const [bannerAnime, setBannerAnime] = useState<{ banner?: string | null; color?: string | null }>();
    const foundBanner = [...watchingItems, ...list.items].find(anime => anime.banner);
    if (!bannerAnime && !isLoading && foundBanner) setBannerAnime(foundBanner);
    usePageColor(bannerAnime?.color);

    const refreshFailed = list.refreshFailed || watching.refreshFailed;
    useEffect(() => {
        if (refreshFailed) toastService.warning("Couldn't load the latest details from AniList. Showing saved info.");
    }, [refreshFailed]);

    const chooseView = (next: View) => {
        setView(next);
        saveView(next);
    };

    const renderResults = () => {
        if (list.isError && !list.data) {
            return <ErrorState title="Couldn't load your watchlist" message={list.error.message} onRetry={() => list.refetch()} />;
        }
        if (isLoading) return <LoadingState text="Loading your watchlist…" />;
        if (isEmpty) {
            return search
                ? <EmptyState title="No match" message="No show in your list matches that search." size="section" />
                : <EmptyState message={tab === "all" ? "Your shows will appear here." : `You have no shows marked ${WATCH_STATUS_LABELS[tab]}.`} size="section" />;
        }

        return (
            <div aria-busy={list.isPlaceholderData} className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4.5 transition-opacity aria-busy:opacity-50">
                {watchingItems.length > 0 && (
                    <>
                        <h2 className="mt-2 text-xl font-bold"><IconText icon={CirclePlay}>Watching now</IconText></h2>
                        <WatchingNow items={watchingItems} />
                        {watching.hasNextPage && (
                            <button type="button" onClick={() => watching.fetchNextPage()} disabled={watching.isFetching} className="btn btn-secondary justify-self-center">
                                Show more you're watching
                            </button>
                        )}
                        {items.length > 0 && <h2 className="mt-2 text-xl font-bold"><IconText icon={Library}>Everything else</IconText></h2>}
                    </>
                )}
                {view === "list" && <WatchlistRows items={items} />}
                {view === "grid" && <WatchlistGrid items={items} />}
                {view === "table" && <WatchlistTable items={items} />}
                {list.isFetchNextPageError
                    ? <ErrorState title="Couldn't load more" message={list.error?.message} onRetry={() => list.fetchNextPage()} size="section" />
                    : list.hasNextPage && <LoadMore key={`${tab} ${sort} ${search}`} onLoadMore={list.fetchNextPage} isFetching={list.isFetching} />}
            </div>
        );
    };

    const isWatchlistEmpty = list.isSuccess && !isLoading && isEmpty && tab === "all" && !search;

    return (
        <>
            <WatchlistBanner image={bannerAnime?.banner} />
            {isWatchlistEmpty ? (
                <EmptyState
                    title="Your watchlist is empty"
                    message='Shows you add will appear here. Find something to watch and choose "Add to watchlist".'
                    actions={<Link viewTransition to="/explore" className="btn btn-primary"><Compass className="size-5" aria-hidden="true" />Explore anime</Link>}
                />
            ) : (
                <section className="edge grid grid-cols-[minmax(0,1fr)] gap-5 pt-6.5 pb-16">
                    <div className="flex flex-wrap items-center justify-between gap-3.5 lg:flex-nowrap">
                        <div role="group" aria-label="Status" className="no-scrollbar -m-1.5 flex min-w-0 gap-1.5 overflow-x-auto p-1.5">
                            {TABS.map(([key, label]) => (
                                <button key={key} type="button" onClick={() => setTab(key)} aria-pressed={tab === key} className="tab max-md:min-h-11">
                                    <IconText icon={key === "all" ? Library : WATCH_STATUS_ICONS[key]}>{label} {key === "all" ? total : counts?.[key]}</IconText>
                                </button>
                            ))}
                        </div>
                        <div role="group" aria-label="View" className="segmented">
                            {(Object.keys(VIEWS) as View[]).map(key => (
                                <button key={key} type="button" onClick={() => chooseView(key)} aria-pressed={view === key} className="max-md:min-h-11">
                                    <IconText icon={VIEW_ICONS[key]}>{VIEWS[key]}</IconText>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="flex gap-2.5">
                        <div className="relative min-w-0 flex-1 md:max-w-70">
                            <Search className="pointer-events-none absolute inset-y-0 left-3.5 my-auto size-4.5 text-neutral-400" aria-hidden="true" />
                            <input
                                type="search"
                                value={searchInput}
                                onChange={(e) => setSearchInput(e.target.value)}
                                placeholder="Search your list"
                                aria-label="Search your list"
                                className="field pl-10"
                            />
                        </div>
                        <select value={sort} onChange={(e) => setSort(e.target.value as WatchlistSort)} aria-label="Sort your list" className="field w-auto">
                            {Object.entries(SORTS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                        </select>
                    </div>

                    {renderResults()}
                </section>
            )}
        </>
    );
}
