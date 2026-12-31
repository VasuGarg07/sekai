import { IconText } from "../ui/IconText";
import { Calendar, Clapperboard, Clock, Languages, Leaf } from "../ui/svgIcons";
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router";
import type { AnimeListItem } from "../shared/interfaces";
import { animeTitle, artStyle, durationLabel, formatLabel, joinFacts, NO_SYNOPSIS, seasonText, statusLabel } from "../shared/labels";
import { WatchlistButton } from "../ui/WatchlistButton";
import { Score } from "../ui/Score";

interface AnimePreviewCardProps {
    anime: AnimeListItem;
    className?: string;
    children: ReactNode;
}

export default function AnimePreviewCard({ anime, className = "", children }: AnimePreviewCardProps) {
    const [isOpen, setIsOpen] = useState(false);
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
    const cardRef = useRef<HTMLElement>(null);
    const previewRef = useRef<HTMLDivElement>(null);

    const changeAfter = (open: boolean, delay: number) => {
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setIsOpen(open), delay);
    };
    const handlePointer = (e: PointerEvent, open: boolean, delay: number) => {
        if (e.pointerType === "mouse") changeAfter(open, delay);
    };

    useEffect(() => () => clearTimeout(timer.current), []);

    useLayoutEffect(() => {
        const preview = previewRef.current;
        if (!isOpen || !preview || !cardRef.current) return;

        const card = cardRef.current.getBoundingClientRect();
        const { offsetWidth: width, offsetHeight: height } = preview;
        const fitsRight = card.right + width + 14 < window.innerWidth;
        preview.style.left = `${fitsRight ? card.right + 6 : Math.max(8, card.left - width - 6)}px`;
        preview.style.top = `${Math.max(74, Math.min(card.top, window.innerHeight - height - 12))}px`;

        const close = () => {
            clearTimeout(timer.current);
            setIsOpen(false);
        };
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") close();
        };
        window.addEventListener("scroll", close, { passive: true });
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            window.removeEventListener("scroll", close);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [isOpen]);

    return (
        <article
            ref={cardRef}
            style={artStyle(anime.color)}
            className={className}
            onPointerEnter={(e) => handlePointer(e, true, 400)}
            onPointerLeave={(e) => handlePointer(e, false, 200)}
            onFocus={(e) => {
                if (e.target.matches("a:focus-visible, button:focus-visible")) changeAfter(true, 0);
            }}
            onBlur={(e) => {
                const preview = previewRef.current;
                if (!preview?.contains(e.target) && !preview?.contains(e.relatedTarget)) changeAfter(false, 0);
            }}
        >
            {children}
            {isOpen && createPortal(
                <div
                    ref={previewRef}
                    style={artStyle(anime.color)}
                    className="open-in fixed z-50 grid max-h-[calc(100dvh-86px)] w-80 gap-2.5 overflow-y-auto rounded-2xl bg-[linear-gradient(150deg,oklch(from_var(--c)_.36_.09_h/.96),#161616f7_70%)] p-5 text-sm text-white shadow-[inset_0_1px_#ffffff40,0_34px_80px_#000e] backdrop-blur-xl"
                >
                    <PreviewContent anime={anime} />
                </div>,
                document.body,
            )}
        </article>
    );
}

function PreviewContent({ anime }: { anime: AnimeListItem }) {
    const facts = ([
        ["Season", Leaf, seasonText(anime)],
        ["Aired", Calendar, anime.startDateText],
        ["Episodes", Clapperboard, anime.episodes],
        ["Length", Clock, durationLabel(anime.duration)],
        ["Other names", Languages, anime.synonyms?.slice(0, 2).join(", ")],
    ] as const).filter(([, , value]) => value);

    return (
        <>
            <h3 className="text-lg/tight font-bold">{animeTitle(anime)}</h3>
            <p><Score value={anime.score} />{joinFacts(formatLabel(anime.type), statusLabel(anime.status))}</p>
            <p className="line-clamp-4 text-[#ddd]">{anime.synopsis || NO_SYNOPSIS}</p>
            <dl className="grid gap-1">
                {facts.map(([label, icon, value]) => (
                    <div key={label} className="grid grid-cols-[116px_minmax(0,1fr)]">
                        <dt className="text-[#bdbdbd]"><IconText icon={icon}>{label}</IconText></dt>
                        <dd className="wrap-anywhere">{value}</dd>
                    </div>
                ))}
            </dl>
            <div className="flex flex-wrap gap-1.5">
                {anime.genres?.map(genre => (
                    <Link key={genre} to={`/genre/${encodeURIComponent(genre)}`} className="pill">{genre}</Link>
                ))}
            </div>
            <WatchlistButton anime={anime} />
        </>
    );
}
