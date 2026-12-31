export interface AnimeListItem {
    id: number;
    image: string | null;
    banner?: string | null;
    color?: string | null;
    title_english: string | null;
    title_romaji: string | null;
    type: string | null;
    duration: number | null;
    score: number | null;
    startDateText: string | null;
    synopsis: string | null;
    synonyms: string[];
    status: string | null;
    genres: string[];
    episodes: number | null;
    season: string | null;
    seasonYear: number | null;
    /** From AniList; not stored in the watchlist */
    isAdult?: boolean;
}

export interface Filters {
    search?: string;
    formatIn?: string[];
    statusIn?: string[];
    season?: string;
    year?: number;
    country?: string;
    sort?: string[];
    genreIn?: string[];
    genreNotIn?: string[];
}

export interface Pagination {
    total: number;
    perPage: number;
    currentPage: number;
    lastPage: number;
    hasNextPage: boolean;
}

// -----------------------------

export interface AnimeTag {
    name: string;
    description: string | null;
    rank: number | null;
    isGeneralSpoiler: boolean;
    isMediaSpoiler: boolean;
}

export interface AnimeRelation {
    relationType: string;
    node: {
        id: number;
        title: { romaji: string | null; english: string | null };
        coverImage: {
            extraLarge: string | null;
            large: string | null;
            color: string | null;
        };
        type: string | null;
        format: string | null;
        status: string | null;
        isAdult: boolean | null;
    };
}

export interface AnimeTrailer {
    id: string;
    site: string;
    thumbnail: string;
}

export interface AnimeDetail extends AnimeListItem {
    coverImage: {
        extraLarge: string | null;
        large: string | null;
    };
    bannerImage: string | null;
    countryOfOrigin: string | null;
    tags: AnimeTag[];
    popularity: number | null;
    favourites: number | null;
    relations: AnimeRelation[];
    recommendations: AnimeListItem[];
    trailer: AnimeTrailer | null;
    nextEpisode: {
        episode: number;
        airingAt: number;
    } | null;
}

// ----------------------------

export type WatchStatus = 'watching' | 'on-hold' | 'plan-to-watch' | 'dropped' | 'completed' | 'rewatch';

/**
 * What is stored in Firestore for each watchlist item (users/{uid}/watchlist/{animeId}).
 * The user's own data (watchStatus, addedAt) plus AniList data that practically never changes
 * (titles, format) — kept so the list stays readable and has a fallback if AniList is down.
 * Everything else (score, airing status, episodes, image...) is fetched fresh from AniList.
 * Older documents may still carry a full AnimeListItem snapshot; it is used only as a fallback.
 */
export interface WatchlistEntry {
    id: number;
    title_romaji: string | null;
    title_english: string | null;
    /** AniList media format (TV, MOVIE, OVA...) — called `type` on AnimeListItem */
    format: string | null;
    watchStatus: WatchStatus;
    addedAt: number;
}

/** A watchlist item ready for display: the stored entry merged with fresh AniList data. */
export interface AnimeWatchList extends AnimeListItem, WatchlistEntry {
    /** True when AniList data couldn't be loaded and the item shows stored/placeholder data */
    isStale?: boolean;
}

// ----------------------------

export interface SekaiUser {
    uid: string,
    email: string | null,
    displayName: string | null,
    photoURL: string | null,
    emailVerified: boolean,
    /** Sign-in methods on the account: "google.com", "github.com", "password" */
    providers: string[],
}

export interface UserPreferences {
    app_theme: string;
    default_watch_status: WatchStatus;
    adult_mode: boolean;
}

export interface ThemeColor {
    name: string;
    label: string;
    className: string;
}

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastAction {
    label: string;
    onClick: () => void;
}

// ----------------------------

// --- API Response Types ---

export interface PagedResult {
    items: AnimeListItem[];
    pageInfo: Pagination;
}

// Raw GraphQL response wrappers — used to type apiClient<T> calls

/** Media object as returned by AniList. Every field is optional because each query selects a subset. */
export interface AniListMedia {
    id: number;
    title?: { english?: string | null; romaji?: string | null } | null;
    coverImage?: { large?: string | null; extraLarge?: string | null; color?: string | null } | null;
    bannerImage?: string | null;
    format?: string | null;
    duration?: number | null;
    averageScore?: number | null;
    startDate?: { year?: number | null; month?: number | null; day?: number | null } | null;
    description?: string | null;
    synonyms?: string[] | null;
    status?: string | null;
    genres?: string[] | null;
    episodes?: number | null;
    season?: string | null;
    seasonYear?: number | null;
    isAdult?: boolean | null;
    countryOfOrigin?: string | null;
    tags?: AnimeTag[] | null;
    popularity?: number | null;
    favourites?: number | null;
    relations?: { edges?: AnimeRelation[] | null } | null;
    recommendations?: { edges?: { node?: { mediaRecommendation?: AniListMedia | null } | null }[] | null } | null;
    trailer?: AnimeTrailer | null;
    nextAiringEpisode?: { episode: number; airingAt: number } | null;
}

export interface AnimeListResponse {
    Page: {
        pageInfo: Pagination;
        media: AniListMedia[];
    };
}

export interface AnimeDetailResponse {
    Media: AniListMedia | null;
}

export interface AnimeMediaPageResponse {
    Page: {
        media: AniListMedia[];
    };
}

export interface GenreCollectionResponse {
    GenreCollection: string[];
}
