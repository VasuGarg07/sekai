export interface PagedRouteConfig {
    path: string;
    title: string;
    sort: string[];
    status?: string;
    ranked?: boolean;
}

export const PAGED_ROUTES: PagedRouteConfig[] = [
    { path: "top-airing", title: "Top airing", sort: ["TRENDING_DESC"], status: "RELEASING", ranked: true },
    { path: "popular", title: "Most popular", sort: ["POPULARITY_DESC"], ranked: true },
    { path: "favourite", title: "Most favourite", sort: ["FAVOURITES_DESC"], ranked: true },
    { path: "recents", title: "Recently released", sort: ["UPDATED_AT_DESC"], status: "RELEASING" },
    { path: "completed", title: "Latest completed", sort: ["END_DATE_DESC"], status: "FINISHED" },
];
