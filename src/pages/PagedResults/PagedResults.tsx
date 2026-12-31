import { IconText } from "../../ui/IconText";
import { LIST_ICONS } from "../../ui/icons";
import { NavLink } from "react-router";
import AnimeResults from "../../components/AnimeResults";
import { useAnimeList } from "../../hooks/useAnimeList";
import { usePageParam } from "../../hooks/usePageParam";
import { PAGED_ROUTES } from "./pagedRoutes";

interface PagedResultsProps {
    title: string;
    sort: string[];
    status?: string;
    ranked?: boolean;
}

const PagedResults = ({ title, sort, status, ranked }: PagedResultsProps) => {
    const [page, setPage] = usePageParam();
    const { data, isLoading, isPlaceholderData, error, refetch } = useAnimeList(sort, status, page);

    return (
        <>
            <h1 className="sr-only">{title}</h1>
            <AnimeResults
                tabsLabel="Lists"
                tabs={PAGED_ROUTES.map(list => (
                    <NavLink key={list.path} to={`/${list.path}`} className="tab flex items-center focus-visible:-outline-offset-3 max-md:min-h-11">
                        <IconText icon={LIST_ICONS[`/${list.path}`]}>{list.title}</IconText>
                    </NavLink>
                ))}
                data={data}
                isLoading={isLoading}
                isUpdating={isPlaceholderData}
                error={error}
                onRetry={() => refetch()}
                onPageChange={setPage}
                ranked={ranked}
            />
        </>
    );
};

export default PagedResults;
