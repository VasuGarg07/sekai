import type { CSSProperties } from "react";
import type { AnimeListItem } from "./interfaces";

const FORMAT_LABELS: Record<string, string> = {
    TV: "TV series", TV_SHORT: "TV short", MOVIE: "Movie", OVA: "OVA", ONA: "ONA", SPECIAL: "Special", MUSIC: "Music",
    MANGA: "Manga", NOVEL: "Novel", ONE_SHOT: "One shot",
};
const STATUS_LABELS: Record<string, string> = {
    FINISHED: "Finished", RELEASING: "Releasing", NOT_YET_RELEASED: "Upcoming", CANCELLED: "Cancelled", HIATUS: "Hiatus",
};
const SEASON_LABELS: Record<string, string> = { WINTER: "Winter", SPRING: "Spring", SUMMER: "Summer", FALL: "Fall" };
const COUNTRY_LABELS: Record<string, string> = { JP: "Japanese", CN: "Chinese", KR: "Korean", TW: "Taiwanese" };

export const NO_SYNOPSIS = "No synopsis yet.";

export const formatLabel = (format: string | null) => format && (FORMAT_LABELS[format] ?? format);
export const statusLabel = (status: string | null) => status && (STATUS_LABELS[status] ?? status);
export const seasonLabel = (season: string | null) => season && (SEASON_LABELS[season] ?? season);
export const countryLabel = (country: string | null) => country && (COUNTRY_LABELS[country] ?? country);
export const episodesLabel = (episodes: number | null) => episodes ? `${episodes} ${episodes === 1 ? "episode" : "episodes"}` : null;
export const durationLabel = (minutes: number | null) =>
    !minutes ? null : minutes >= 60 ? `${Math.floor(minutes / 60)}h ${minutes % 60}m` : `${minutes} min`;
export const seasonText = (anime: Pick<AnimeListItem, "season" | "seasonYear">) =>
    [seasonLabel(anime.season), anime.seasonYear].filter(Boolean).join(" ");

export const animeTitle = (anime: { title_english: string | null; title_romaji: string | null }) =>
    anime.title_english ?? anime.title_romaji ?? "Untitled";

export const joinFacts = (...parts: (string | number | null | undefined)[]) => parts.filter(Boolean).join(", ");

export const artStyle = (color?: string | null) => (color ? { "--c": color } : {}) as CSSProperties;
