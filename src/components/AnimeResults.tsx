import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router";
import type { PagedResult } from "../shared/interfaces";
import EmptyState from "../ui/EmptyState";
import ErrorState from "../ui/ErrorState";
import LoadingState from "../ui/LoadingState";
import Pagination from "../ui/Pagination";
import ToggleButton from "../ui/ToggleButton";
import AnimeGallery from "./AnimeGallery";

const VIEW_KEY = "results-view";

interface AnimeResultsProps {
    tabs: ReactNode;
    tabsLabel: string;
    data: PagedResult | undefined;
    isLoading: boolean;
    isUpdating: boolean;
    error: Error | null;
    onRetry: () => void;
    onPageChange: (page: number) => void;
    emptyMessage?: string;
    ranked?: boolean;
}

export default function AnimeResults({
    tabs,
    tabsLabel,
    data,
    isLoading,
    isUpdating,
    error,
    onRetry,
    onPageChange,
    emptyMessage = "Nothing matches here right now. Try another list or come back later.",
    ranked = false,
}: AnimeResultsProps) {
    const [showTiles, setShowTiles] = useState(() => sessionStorage.getItem(VIEW_KEY) === "tiles");
    const tabsRef = useRef<HTMLElement>(null);

    useEffect(() => {
        tabsRef.current?.querySelector("[aria-current]")?.scrollIntoView({ block: "nearest", inline: "center" });
    }, []);

    const changeView = (tiles: boolean) => {
        sessionStorage.setItem(VIEW_KEY, tiles ? "tiles" : "grid");
        setShowTiles(tiles);
    };

    let body: ReactNode;
    if (isLoading) {
        body = <LoadingState text="Loading anime..." />;
    } else if (error) {
        body = <ErrorState title="Couldn't load anime" message={error.message} onRetry={onRetry} />;
    } else if (!data || data.items.length === 0) {
        body = (
            <EmptyState
                title="No anime found"
                message={emptyMessage}
                actions={<Link to="/" className="btn btn-primary">Go home</Link>}
            />
        );
    } else {
        body = (
            <div aria-busy={isUpdating} className={`min-w-0 transition-opacity ${isUpdating ? "pointer-events-none opacity-45" : ""}`}>
                <AnimeGallery
                    data={data.items}
                    tileView={showTiles}
                    firstRank={ranked ? (data.pageInfo.currentPage - 1) * data.pageInfo.perPage + 1 : undefined}
                />
                <Pagination
                    currentPage={data.pageInfo.currentPage}
                    totalPages={data.pageInfo.lastPage}
                    onPageChange={onPageChange}
                />
            </div>
        );
    }

    return (
        <section className="edge grid grid-cols-[minmax(0,1fr)] gap-5 pt-6.5 pb-12">
            <div className="flex flex-wrap items-center justify-between gap-3.5 md:flex-nowrap">
                <nav ref={tabsRef} aria-label={tabsLabel} className="no-scrollbar flex min-w-0 gap-1.5 overflow-x-auto max-md:w-full">
                    {tabs}
                </nav>
                <ToggleButton showTiles={showTiles} setShowTiles={changeView} />
            </div>
            {body}
        </section>
    );
}
