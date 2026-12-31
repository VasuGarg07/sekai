import { ArrowDown, ArrowUp, ArrowUpDown } from "../../ui/svgIcons";
import { memo, useMemo, useState, type ReactNode } from "react";
import { Link } from "react-router";
import { animePath } from "../../shared/animePath";
import { WATCH_STATUS_LABELS } from "../../shared/constants";
import type { AnimeWatchList } from "../../shared/interfaces";
import { animeTitle, durationLabel, formatLabel, seasonLabel, statusLabel } from "../../shared/labels";
import { formatDateEpoch } from "../../shared/utilities";
import { WatchStatusSelect } from "../../ui/WatchStatusSelect";
import { RemoveButton } from "./RemoveButton";
import { Score } from "../../ui/Score";

interface Column {
    label: string;
    value: (anime: AnimeWatchList) => string | number | null;
    cell?: (anime: AnimeWatchList) => ReactNode;
}

const genresText = ({ genres }: AnimeWatchList) =>
    genres.slice(0, 3).join(", ") + (genres.length > 3 ? ` +${genres.length - 3}` : "");

const COLUMNS: Column[] = [
    {
        label: "Title",
        value: animeTitle,
        cell: anime => (
            <Link viewTransition to={animePath(anime.id)} title={animeTitle(anime)} className="flex w-44 items-center gap-3 font-bold text-white hover:underline md:w-68">
                <span className="h-12 w-9 shrink-0 overflow-hidden rounded bg-neutral-800">
                    {anime.image && <img src={anime.image} alt="" loading="lazy" className="size-full object-cover" />}
                </span>
                <span className="truncate">{animeTitle(anime)}</span>
            </Link>
        ),
    },
    { label: "Type", value: anime => formatLabel(anime.type) },
    { label: "Episodes", value: anime => anime.episodes },
    { label: "Duration", value: anime => anime.duration, cell: anime => durationLabel(anime.duration) },
    { label: "Score", value: anime => anime.score, cell: anime => <Score value={anime.score} /> },
    { label: "Status", value: anime => statusLabel(anime.status) },
    {
        label: "Watch status",
        value: anime => WATCH_STATUS_LABELS[anime.watchStatus],
        cell: anime => <WatchStatusSelect anime={anime} status={anime.watchStatus} className="min-w-40" />,
    },
    { label: "Season", value: anime => seasonLabel(anime.season) },
    { label: "Year", value: anime => anime.seasonYear },
    { label: "Genres", value: anime => anime.genres.join(), cell: genresText },
    {
        label: "Start date",
        value: anime => anime.startDateText && Date.parse(anime.startDateText),
        cell: anime => anime.startDateText,
    },
    { label: "Added", value: anime => anime.addedAt, cell: anime => formatDateEpoch(anime.addedAt) },
];

const stickyCell = "first:sticky first:left-0 first:z-1";

function sortItems(items: AnimeWatchList[], column: Column, isDescending: boolean) {
    return [...items].sort((a, b) => {
        const x = column.value(a) || null;
        const y = column.value(b) || null;
        if (x === null || y === null) return Number(x === null) - Number(y === null);
        const order = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y));
        return isDescending ? -order : order;
    });
}

function WatchlistTable({ items }: { items: AnimeWatchList[] }) {
    const [sorted, setSorted] = useState<{ column: Column; isDescending: boolean } | null>(null);
    const rows = useMemo(() => sorted ? sortItems(items, sorted.column, sorted.isDescending) : items, [items, sorted]);

    const sortBy = (column: Column) =>
        setSorted(prev => ({ column, isDescending: prev?.column === column && !prev.isDescending }));

    return (
        <div role="region" aria-label="Watchlist table" tabIndex={0} className="overflow-x-auto rounded-xl bg-white/6 shadow-[inset_0_1px_#ffffff2b]">
            <table className="w-full border-collapse text-left text-[.9375rem] whitespace-nowrap">
                <thead>
                    <tr>
                        {COLUMNS.map(column => {
                            const isSorted = sorted?.column === column;
                            const Icon = !isSorted ? ArrowUpDown : sorted.isDescending ? ArrowDown : ArrowUp;
                            return (
                                <th
                                    key={column.label}
                                    scope="col"
                                    aria-sort={!isSorted ? "none" : sorted.isDescending ? "descending" : "ascending"}
                                    className={`bg-neutral-800 p-0 ${stickyCell}`}
                                >
                                    <button type="button" onClick={() => sortBy(column)} className="flex min-h-12 w-full items-center gap-1.5 px-3.5 font-bold -outline-offset-3 hover:bg-white/10">
                                        {column.label}
                                        <Icon className={`size-4 ${isSorted ? "" : "opacity-50"}`} aria-hidden="true" />
                                    </button>
                                </th>
                            );
                        })}
                        <th scope="col" className="bg-neutral-800 px-3.5 font-bold">Remove</th>
                    </tr>
                </thead>
                <tbody>
                    {rows.map(anime => (
                        <tr key={anime.id} className="group border-t border-white/10 text-neutral-300 hover:bg-white/7">
                            {COLUMNS.map(({ label, value, cell = value }) => (
                                <td key={label} className={`px-3.5 py-2 first:bg-neutral-900 group-hover:first:bg-neutral-800 ${stickyCell}`}>
                                    {cell(anime) || "-"}
                                </td>
                            ))}
                            <td className="px-3.5 py-2"><RemoveButton anime={anime} /></td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default memo(WatchlistTable);
