import { useUpdateAnime } from "../hooks/useUpdateAnime";
import { WATCH_STATUS_LABELS } from "../shared/constants";
import type { AnimeListItem, WatchStatus } from "../shared/interfaces";
import { animeTitle } from "../shared/labels";

interface WatchStatusSelectProps {
    anime: AnimeListItem;
    status: WatchStatus;
    className?: string;
}

export function WatchStatusSelect({ anime, status, className = "" }: WatchStatusSelectProps) {
    const { mutate, isPending, variables } = useUpdateAnime();

    return (
        <select
            value={isPending ? variables.watchStatus : status}
            disabled={isPending}
            onChange={(e) => mutate({ anime, watchStatus: e.target.value as WatchStatus, previous: status })}
            aria-label={`Watch status of ${animeTitle(anime)}`}
            className={`field font-semibold ${className}`}
        >
            {Object.entries(WATCH_STATUS_LABELS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
    );
}
