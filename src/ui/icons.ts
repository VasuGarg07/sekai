import { Bookmark, CircleCheck, CirclePlay, CircleX, Flame, Heart, ListChecks, Pause, Repeat, Sparkles, TrendingUp, type IconType } from "./svgIcons";
import type { WatchStatus } from "../shared/interfaces";

export const WATCH_STATUS_ICONS: Record<WatchStatus, IconType> = {
    watching: CirclePlay,
    completed: CircleCheck,
    "on-hold": Pause,
    "plan-to-watch": Bookmark,
    dropped: CircleX,
    rewatch: Repeat,
};

export const LIST_ICONS: Record<string, IconType> = {
    "/top-airing": TrendingUp,
    "/popular": Flame,
    "/favourite": Heart,
    "/recents": Sparkles,
    "/completed": ListChecks,
};
