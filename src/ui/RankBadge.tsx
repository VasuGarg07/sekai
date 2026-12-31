export function RankBadge({ rank }: { rank?: number }) {
    if (!rank) return null;
    return (
        <span className="pointer-events-none absolute top-2 left-2 z-1 grid h-7 min-w-7 place-items-center rounded-md bg-black/75 px-1.5 text-sm leading-none font-extrabold text-white shadow-[inset_0_0_0_1px_#ffffff2b] backdrop-blur-sm">
            <span><span className="sr-only">Rank </span>{rank}</span>
        </span>
    );
}
