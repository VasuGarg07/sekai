import { Search, SlidersHorizontal, X } from "../../ui/svgIcons";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useSearchParams } from "react-router";
import AnimeGallery from "../../components/AnimeGallery";
import { useAdvancedAnimeSearch } from "../../hooks/useAdvancedAnimeSearch";
import { usePageParam } from "../../hooks/usePageParam";
import type { Filters } from "../../shared/interfaces";
import EmptyState from "../../ui/EmptyState";
import ErrorState from "../../ui/ErrorState";
import LoadingState from "../../ui/LoadingState";
import Pagination from "../../ui/Pagination";
import ToggleButton from "../../ui/ToggleButton";
import { statusActionClass } from "../../ui/statusActionClass";
import AnimeFilters from "./AnimeFilters";
import { activeFilters, filtersFromParams, filtersToParams } from "./filterParams";

const TYPING_PAUSE = 400;
const FILTERS_ID = "explore-filters";

const AdvancedSearch = () => {
    const [showTiles, setShowTiles] = useState(false);
    const [searchParams, setSearchParams] = useSearchParams();
    const [page, setPage] = usePageParam();
    const filters = useMemo(() => filtersFromParams(searchParams), [searchParams]);
    const urlTitle = filters.search ?? "";

    const [title, setTitle] = useState(urlTitle);
    const [lastUrlTitle, setLastUrlTitle] = useState(urlTitle);
    if (urlTitle !== lastUrlTitle) {
        setLastUrlTitle(urlTitle);
        if (urlTitle !== title.trim()) setTitle(urlTitle);
    }

    useEffect(() => {
        if (title.trim() === urlTitle) return;
        const timer = setTimeout(() => {
            setSearchParams(
                prev => filtersToParams({ ...filtersFromParams(prev), search: title }, prev),
                { replace: true, flushSync: true },
            );
        }, TYPING_PAUSE);
        return () => clearTimeout(timer);
    }, [title, urlTitle, setSearchParams]);

    const changeFilters = (changes: Partial<Filters>) => {
        setSearchParams(prev => filtersToParams({ ...filters, search: title, ...changes }, prev), { flushSync: true });
    };

    const resetFilters = () => {
        setTitle("");
        setSearchParams(prev => filtersToParams({}, prev), { flushSync: true });
    };

    const { data, isLoading, isPlaceholderData, error, refetch } = useAdvancedAnimeSearch({
        ...filters,
        sort: filters.sort ?? (filters.search ? ["SEARCH_MATCH"] : undefined),
        page,
    });

    const chips = activeFilters(filters);

    let results: ReactNode;
    if (isLoading) {
        results = <LoadingState text="Searching anime…" />;
    } else if (error) {
        results = <ErrorState title="Search failed" message={error.message} onRetry={() => refetch()} />;
    } else if (!data || data.items.length === 0) {
        results = (
            <EmptyState
                title="No anime found"
                message="Nothing matches these filters. Remove a few, or try a different title."
                actions={<button type="button" onClick={resetFilters} className={statusActionClass.primary}>Reset filters</button>}
            />
        );
    } else {
        results = (
            <>
                <AnimeGallery data={data.items} tileView={showTiles} columnsClassName="grid-cols-2 md:grid-cols-3 xl:grid-cols-5" />
                <Pagination
                    currentPage={data.pageInfo.currentPage}
                    totalPages={data.pageInfo.lastPage}
                    onPageChange={setPage}
                />
            </>
        );
    }

    return (
        <div className="edge grid grid-cols-[minmax(0,1fr)] items-start gap-8 pt-4 pb-12 md:grid-cols-[270px_minmax(0,1fr)] md:pt-6">
            <AnimeFilters id={FILTERS_ID} filters={filters} onChange={changeFilters} onReset={resetFilters} />

            <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-5">
                <div className="flex gap-2.5">
                    <div className="relative min-w-0 flex-1">
                        <Search className="pointer-events-none absolute inset-y-0 left-5 my-auto size-6 text-neutral-400" aria-hidden="true" />
                        <input
                            type="search"
                            aria-label="Search by title"
                            placeholder="Search by title"
                            value={title}
                            onChange={e => setTitle(e.target.value)}
                            className="field min-h-14 rounded-xl pr-5 pl-14 text-xl transition-shadow focus:shadow-[0_0_40px_color-mix(in_srgb,var(--color-accent-solid)_45%,transparent)]"
                        />
                    </div>
                    <button type="button" popoverTarget={FILTERS_ID} className="btn btn-secondary shrink-0 px-4 md:hidden">
                            <SlidersHorizontal className="size-5" aria-hidden="true" />
                        {chips.length ? `Filters (${chips.length})` : "Filters"}
                    </button>
                </div>

                <div className="flex items-start justify-between gap-4">
                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                        <h1 className="mr-2 min-w-0 text-2xl font-bold wrap-anywhere">
                            {urlTitle ? `Results for “${urlTitle}”` : "Explore"}
                        </h1>
                        {chips.map(({ label, without }, index) => (
                            <button
                                key={index}
                                type="button"
                                aria-label={`Remove ${label}`}
                                onClick={() => changeFilters(without)}
                                className="pill gap-1.5 max-md:min-h-11"
                            >
                                {label}
                                <X className="size-4" aria-hidden="true" />
                            </button>
                        ))}
                    </div>
                    <ToggleButton showTiles={showTiles} setShowTiles={setShowTiles} />
                </div>

                <div
                    aria-busy={isLoading || isPlaceholderData}
                    className={`transition-opacity ${isPlaceholderData ? "pointer-events-none opacity-50" : ""}`}
                >
                    {results}
                </div>
            </div>
        </div>
    );
};

export default AdvancedSearch;
