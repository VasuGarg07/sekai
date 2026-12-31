import { RefreshCw } from "../../ui/svgIcons";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useWatchlistSet, watchlistIdsKey } from "../../hooks/useWatchlistSet";
import { userDisplayName } from "../../shared/utilities";
import { useAppSelector } from "../../store/reduxHooks";
import { toastService } from "../../ui/toastService";

export function WatchlistBanner({ image }: { image?: string | null }) {
    const user = useAppSelector(state => state.auth.user);
    const total = useWatchlistSet().size;
    const queryClient = useQueryClient();
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [failedPhotoURL, setFailedPhotoURL] = useState<string | null>(null);

    if (!user) return null;
    const name = userDisplayName(user);

    const refresh = async () => {
        setIsRefreshing(true);
        try {
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: ["watchlist", user.uid] }, { throwOnError: true }),
                queryClient.invalidateQueries({ queryKey: watchlistIdsKey(user.uid) }, { throwOnError: true }),
            ]);
        } catch {
            toastService.error("Couldn't refresh your watchlist. Please try again.");
        } finally {
            setIsRefreshing(false);
        }
    };

    return (
        <section className="bleed-top edge relative flex min-h-48 flex-wrap items-end gap-3.5 pt-20 pb-6.5 md:min-h-58 md:flex-nowrap md:gap-5.5">
            {image && <img src={image} alt="" className="art-fade absolute inset-x-0 top-0 h-[135%] w-full object-cover opacity-60" />}
            <span aria-hidden="true" className="avatar relative size-14.5 shrink-0 text-2xl shadow-[0_0_0_4px_#000,0_0_46px_color-mix(in_srgb,var(--color-accent-solid)_70%,transparent)] md:size-21 md:text-4xl">
                {user.photoURL && failedPhotoURL !== user.photoURL
                    ? <img src={user.photoURL} alt="" className="size-full object-cover" onError={() => setFailedPhotoURL(user.photoURL)} />
                    : name[0].toUpperCase()}
            </span>
            <div className="relative min-w-0 flex-1">
                <h1 className="text-[clamp(1.75rem,4vw,3.25rem)] leading-tight font-black tracking-tight text-balance wrap-anywhere">{name}'s watchlist</h1>
                <p className="font-semibold text-neutral-200">{total.toLocaleString()} {total === 1 ? "show" : "shows"}</p>
            </div>
            <button type="button" onClick={refresh} disabled={isRefreshing} className="btn btn-secondary relative">
                <RefreshCw className={`size-4.5 ${isRefreshing ? "animate-spin" : ""}`} aria-hidden="true" />
                {isRefreshing ? "Refreshing…" : "Refresh"}
            </button>
        </section>
    );
}
