import AnimeGalleryCard from "../../components/AnimeGalleryCard";
import { useAnimeList } from "../../hooks/useAnimeList";
import EmptyState from "../../ui/EmptyState";
import ErrorState from "../../ui/ErrorState";
import LoadingState from "../../ui/LoadingState";
import SectionHeading from "./SectionHeading";

export default function CurrentSeasonAnime() {
    const { data, isLoading, error, refetch } = useAnimeList(["UPDATED_AT_DESC"], "RELEASING");

    return (
        <section className="pt-8 pb-16">
            <SectionHeading title="Recently released" path="/recents" />
            {isLoading && <LoadingState size="section" text="Loading recently released anime..." />}
            {error && !data && (
                <ErrorState size="section" title="Couldn't load recent releases" message={error.message} onRetry={() => refetch()} />
            )}
            {data?.items.length === 0 && (
                <EmptyState size="section" title="No recent releases" message="Nothing new has aired recently. Check back soon!" />
            )}
            {!!data?.items.length && (
                <div className="edge grid grid-cols-2 gap-x-3.5 gap-y-5 pt-3 md:grid-cols-4 md:gap-x-4.5 md:gap-y-7 lg:grid-cols-6">
                    {data.items.map((anime) => <AnimeGalleryCard key={anime.id} anime={anime} />)}
                </div>
            )}
        </section>
    );
}
