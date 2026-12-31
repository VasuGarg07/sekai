import { IconText } from "../../ui/IconText";
import { Clock, Flame, Star, TrendingUp } from "../../ui/svgIcons";
import { Link, useParams, useSearchParams } from "react-router";
import AnimeResults from "../../components/AnimeResults";
import { useAdvancedAnimeSearch } from "../../hooks/useAdvancedAnimeSearch";
import { isAdultGenre } from "../../hooks/useGenres";
import { usePageParam } from "../../hooks/usePageParam";
import { usePageColor } from "../../hooks/usePageColor";
import { useAdultMode } from "../../hooks/useUpdatePreferences";
import { useAppSelector } from "../../store/reduxHooks";
import StatusState from "../../ui/StatusState";
import { statusActionClass } from "../../ui/statusActionClass";

const SORTS = [
    { key: "POPULARITY_DESC", label: "Popular", icon: Flame },
    { key: "SCORE_DESC", label: "Top rated", icon: Star },
    { key: "TRENDING_DESC", label: "Trending", icon: TrendingUp },
    { key: "START_DATE_DESC", label: "Newest", icon: Clock },
];

export default function GenrePage() {
    const { genre = "" } = useParams<{ genre: string }>();
    const adultMode = useAdultMode();
    const isLoggedIn = useAppSelector(state => !!state.auth.user);

    if (isAdultGenre(genre) && !adultMode) {
        return (
            <StatusState
                title="This genre is 18+"
                message={isLoggedIn
                    ? "Turn on 18+ Mode in Settings to browse this genre."
                    : "Log in and turn on 18+ Mode in Settings to browse this genre."}
                actions={
                    <Link to={isLoggedIn ? "/settings" : "/login"} className={statusActionClass.primary}>
                        {isLoggedIn ? "Open Settings" : "Log in"}
                    </Link>
                }
            />
        );
    }

    return <GenreResults genre={genre} />;
}

function GenreResults({ genre }: { genre: string }) {
    const [searchParams] = useSearchParams();
    const [page, setPage] = usePageParam();

    const sortParam = searchParams.get("sort");
    const sort = SORTS.find(s => s.key === sortParam)?.key ?? SORTS[0].key;

    const { data, isLoading, isPlaceholderData, error, refetch } = useAdvancedAnimeSearch({
        genreIn: [genre],
        sort: [sort],
        page,
    });

    const banner = data?.items.find(anime => anime.banner)?.banner;
    usePageColor(data?.items[0]?.color);

    return (
        <>
            <div className="edge bleed-top relative grid min-h-57.5 items-end pt-20 md:min-h-85">
                {banner && (
                    <img
                        src={banner}
                        alt=""
                        className="art-fade absolute inset-x-0 top-0 h-[130%] w-full object-cover opacity-75"
                    />
                )}
                <h1 className="relative min-w-0 pb-[.06em] text-[clamp(2.75rem,12vw,12.5rem)] leading-[.95] font-black tracking-[-.05em] wrap-anywhere text-white [text-shadow:0_6px_50px_#000a]">
                    {genre}
                </h1>
            </div>
            <AnimeResults
                tabsLabel="Sort"
                tabs={SORTS.map(s => (
                    <Link
                        key={s.key}
                        to={`?sort=${s.key}`}
                        replace
                        aria-current={s.key === sort ? "true" : undefined}
                        className="tab flex items-center focus-visible:-outline-offset-3 max-md:min-h-11"
                    >
                        <IconText icon={s.icon}>{s.label}</IconText>
                    </Link>
                ))}
                data={data}
                isLoading={isLoading}
                isUpdating={isPlaceholderData}
                error={error}
                onRetry={() => refetch()}
                onPageChange={setPage}
                emptyMessage={`We couldn't find any ${genre} anime. Check the genre name or try another one.`}
            />
        </>
    );
}
