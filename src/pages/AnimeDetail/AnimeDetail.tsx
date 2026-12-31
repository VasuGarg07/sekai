import { IconText } from "../../ui/IconText";
import { Sparkles } from "../../ui/svgIcons";
import { Link, useParams } from "react-router";
import AnimeGalleryCard from "../../components/AnimeGalleryCard";
import { useAnimeDetail } from "../../hooks/useAnimeDetail";
import { usePageColor } from "../../hooks/usePageColor";
import { useAdultMode } from "../../hooks/useUpdatePreferences";
import { ApiError } from "../../shared/apiClient";
import { useAppSelector } from "../../store/reduxHooks";
import EmptyState from "../../ui/EmptyState";
import ErrorState from "../../ui/ErrorState";
import LoadingState from "../../ui/LoadingState";
import StatusState from "../../ui/StatusState";
import { statusActionClass } from "../../ui/statusActionClass";
import DetailFacts from "./DetailFacts";
import DetailHero from "./DetailHero";
import Relations from "./Relations";
import StoryAndTags from "./StoryAndTags";
import Trailer from "./Trailer";

const AnimeDetail = () => {
    const { id } = useParams<{ id: string }>();
    const animeId = id ? parseInt(id, 10) : NaN;

    const adultMode = useAdultMode();
    const isLoggedIn = useAppSelector(state => !!state.auth.user);

    const { data, isLoading, error, refetch } = useAnimeDetail(animeId);
    usePageColor(data?.color);

    if (isNaN(animeId)) {
        return (
            <ErrorState
                title="That link doesn't look right"
                message="The anime ID in the address isn't valid."
                actions={<Link to="/" className={statusActionClass.secondary}>Go home</Link>}
            />
        );
    }

    if (isLoading) {
        return <LoadingState text="Loading anime..." />;
    }

    if (error && !data) {
        const isNotFound = error instanceof ApiError && error.status === 404;
        return (
            <ErrorState
                title={isNotFound ? "Anime not found" : "Couldn't load this anime"}
                message={isNotFound ? "This anime doesn't exist on AniList, or it was removed." : error.message}
                onRetry={isNotFound ? undefined : () => refetch()}
                actions={<Link to="/" className={statusActionClass.secondary}>Go home</Link>}
            />
        );
    }

    if (!data) {
        return <EmptyState title="Not available" message="The title you're looking for is not available." />;
    }

    if (data.isAdult && !adultMode) {
        return (
            <StatusState
                title="This title is 18+"
                message={isLoggedIn
                    ? "Turn on 18+ Mode in Settings to view adult titles."
                    : "Log in and turn on 18+ Mode in Settings to view adult titles."}
                actions={
                    <Link to={isLoggedIn ? "/settings" : "/login"} className={statusActionClass.primary}>
                        {isLoggedIn ? "Open Settings" : "Log in"}
                    </Link>
                }
            />
        );
    }

    const relations = adultMode ? data.relations : data.relations.filter(r => !r.node.isAdult);
    const recommendations = adultMode ? data.recommendations : data.recommendations.filter(r => !r.isAdult);

    return (
        <article key={data.id} className="bleed-top relative overflow-x-clip pb-16">
            <DetailHero anime={data} />
            <DetailFacts anime={data} />
            <StoryAndTags anime={data} />
            {data.trailer && <Trailer trailer={data.trailer} />}
            {relations.length > 0 && <Relations relations={relations} />}
            {recommendations.length > 0 && (
                <section className="edge pt-10">
                    <h2 className="mb-4 text-2xl font-bold"><IconText icon={Sparkles}>Recommendations</IconText></h2>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                        {recommendations.map(anime => <AnimeGalleryCard key={anime.id} anime={anime} />)}
                    </div>
                </section>
            )}
        </article>
    );
};

export default AnimeDetail;
