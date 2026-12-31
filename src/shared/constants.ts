import type { ThemeColor, UserPreferences, WatchStatus } from './interfaces';

export const navigationLinks = [
    { name: 'Top airing', path: '/top-airing' },
    { name: 'Most popular', path: '/popular' },
    { name: 'Most favourite', path: '/favourite' },
    { name: 'Recently released', path: '/recents' },
    { name: 'Latest completed', path: '/completed' },
];

export const FORMATS = [
    { key: "TV", label: "TV series" },
    { key: "MOVIE", label: "Movie" },
    { key: "OVA", label: "OVA" },
    { key: "ONA", label: "ONA" },
    { key: "SPECIAL", label: "Special" },
    { key: "MUSIC", label: "Music" },
];

export const STATUSES = [
    { key: "FINISHED", label: "Finished" },
    { key: "RELEASING", label: "Releasing" },
    { key: "NOT_YET_RELEASED", label: "Upcoming" },
    { key: "CANCELLED", label: "Cancelled" },
    { key: "HIATUS", label: "Hiatus" },
];

export const SEASONS = [
    { key: "WINTER", label: "Winter" },
    { key: "SPRING", label: "Spring" },
    { key: "SUMMER", label: "Summer" },
    { key: "FALL", label: "Fall" },
];

export const COUNTRIES = [
    { key: "JP", label: "Japanese" },
    { key: "CN", label: "Chinese" },
    { key: "KR", label: "Korean" },
    { key: "TW", label: "Taiwanese" },
];

export const SORT_OPTIONS = [
    { key: 'SEARCH_MATCH', label: 'Most Relevance' },
    { key: "POPULARITY_DESC", label: "Popularity" },
    { key: "TRENDING_DESC", label: "Trending" },
    { key: "SCORE_DESC", label: "Score" },
    { key: "UPDATED_AT_DESC", label: "Recently Updated" },
    { key: "START_DATE_DESC", label: "Start Date" },
    { key: "TITLE_ROMAJI", label: "Title (A-Z)" },
    { key: "EPISODES_DESC", label: "Episode Count" },
];

export const WATCH_STATUS_LABELS: Record<WatchStatus, string> = {
    'watching': 'Watching',
    'completed': 'Completed',
    'on-hold': 'On hold',
    'plan-to-watch': 'Plan to watch',
    'dropped': 'Dropped',
    'rewatch': 'Rewatch',
};

export const MAX_USER_DOCUMENTS = 2000;

export const DEFAULT_PREFERENCES: UserPreferences = {
    app_theme: "rose",
    default_watch_status: "watching",
    adult_mode: false,
};


export const AVAILABLE_THEMES: ThemeColor[] = [
    { name: 'rose', label: 'Rose', className: 'bg-rose-500' },
    { name: 'cyan', label: 'Cyan', className: 'bg-cyan-500' },
    { name: 'orange', label: 'Orange', className: 'bg-orange-500' },
    { name: 'emerald', label: 'Emerald', className: 'bg-emerald-500' },
    { name: 'fuchsia', label: 'Fuchsia', className: 'bg-fuchsia-500' },
    // { name: 'slate', label: 'Slate', className: 'bg-slate-500' }
];