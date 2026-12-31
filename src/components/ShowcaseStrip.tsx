import { useAnimeList } from "../hooks/useAnimeList";
import SectionHeading from "../pages/Homepage/SectionHeading";
import ErrorState from "../ui/ErrorState";
import LoadingState from "../ui/LoadingState";
import { ShowcaseItem } from "./ShowcaseItem";

interface ShowcaseStripProps {
    title: string;
    path: string;
    sort: string[];
    status?: string;
}

export function ShowcaseStrip({ title, path, sort, status }: ShowcaseStripProps) {
    const { data, isLoading, error, refetch } = useAnimeList(sort, status, 1, 5);

    return (
        <section className="pt-8">
            <SectionHeading title={title} path={path} />
            {isLoading && <LoadingState size="section" text="Loading anime..." />}
            {error && !data && (
                <ErrorState size="section" title="Couldn't load this list" message={error.message} onRetry={() => refetch()} />
            )}
            {data && (
                <ul className="edge no-scrollbar grid auto-cols-[210px] grid-flow-col gap-3.5 overflow-x-auto -mb-8 pt-3 pb-14 md:auto-cols-[minmax(250px,1fr)]">
                    {data.items.map((anime) => <ShowcaseItem key={anime.id} anime={anime} />)}
                </ul>
            )}
        </section>
    );
}
