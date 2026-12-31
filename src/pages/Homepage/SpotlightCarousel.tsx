import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { useSwipeable } from "react-swipeable";
import SpotlightItem from "../../components/SpotlightItem";
import { useAnimeSpotlight } from "../../hooks/useAnimeSpotlight";
import { usePageColor } from "../../hooks/usePageColor";
import type { AnimeListItem } from "../../shared/interfaces";
import { animeTitle, artStyle } from "../../shared/labels";
import EmptyState from "../../ui/EmptyState";
import ErrorState from "../../ui/ErrorState";
import LoadingState from "../../ui/LoadingState";
import "./spotlight.css";

const SLIDE_TIME = 5000;
const HERO_HEIGHT = "min-h-[78vh] md:min-h-[min(86vh,790px)]";

export default function SpotlightCarousel() {
    const { data: shows, isLoading, error, refetch } = useAnimeSpotlight();

    if (shows?.length) return <Spotlight shows={shows} />;

    return (
        <div className={`bleed-top grid items-center pt-16 ${HERO_HEIGHT}`}>
            {isLoading ? (
                <LoadingState text="Fetching spotlight anime..." />
            ) : error ? (
                <ErrorState title="Couldn't load the spotlight" message={error.message} onRetry={() => refetch()} />
            ) : (
                <EmptyState
                    title="Nothing to show yet"
                    message="We couldn't find any spotlight anime. Try again later."
                    actions={<button type="button" onClick={() => refetch()} className="btn btn-primary">Try again</button>}
                />
            )}
        </div>
    );
}

function Spotlight({ shows }: { shows: AnimeListItem[] }) {
    const [{ current, previous, way }, setSlide] = useState({ current: 0, previous: -1, way: 1 });
    const sectionRef = useRef<HTMLElement>(null);
    const slidesRef = useRef<HTMLDivElement>(null);
    const stripRef = useRef<HTMLDivElement>(null);

    usePageColor(shows[current].color);

    const goTo = (target: number, way: number) => {
        const index = (target + shows.length) % shows.length;
        if (index === current) return;
        if (slidesRef.current?.contains(document.activeElement)) {
            (stripRef.current?.children[index] as HTMLElement).focus({ preventScroll: true });
        }
        setSlide({ current: index, previous: current, way });
    };

    useEffect(() => {
        const strip = stripRef.current;
        const thumb = strip?.children[current] as HTMLElement;
        if (strip) strip.scrollLeft = thumb.offsetLeft - (strip.clientWidth - thumb.clientWidth) / 2;

        const nextBanner = shows[(current + 1) % shows.length].banner;
        if (nextBanner) new Image().src = nextBanner;

        if (shows.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const timer = setInterval(() => {
            const isPaused = document.hidden || window.scrollY > 500 || sectionRef.current?.matches(":hover, :has(:focus-visible)");
            if (!isPaused) setSlide({ current: (current + 1) % shows.length, previous: current, way: 1 });
        }, SLIDE_TIME);
        return () => clearInterval(timer);
    }, [current, shows]);

    const swipe = useSwipeable({
        onSwipedLeft: () => goTo(current + 1, 1),
        onSwipedRight: () => goTo(current - 1, -1),
        delta: 50,
        trackMouse: true,
    });

    return (
        <section ref={sectionRef} aria-label="Spotlight" className="bleed-top relative grid grid-cols-[minmax(0,1fr)]">
            <div {...swipe} className="touch-pan-y select-none [grid-area:1/1]">
                <div
                    ref={slidesRef}
                    style={{ "--way": way } as CSSProperties}
                    className={`grid grid-cols-[minmax(0,1fr)] overflow-clip perspective-[1600px] ${HERO_HEIGHT}`}
                >
                    {shows.map((anime, index) => (index === current || index === previous) && (
                        <SpotlightItem
                            key={anime.id}
                            anime={anime}
                            isCurrent={index === current}
                            className={index === previous ? "slide-out" : previous >= 0 ? "slide-in" : ""}
                        />
                    ))}
                </div>
            </div>

            <div className="pointer-events-none relative -mb-9 min-w-0 self-end [grid-area:1/1] md:-mb-6.5">
                <div
                    ref={stripRef}
                    role="group"
                    aria-label="Choose a spotlight show"
                    style={artStyle(shows[current].color)}
                    className="edge no-scrollbar relative flex gap-3 overflow-x-auto pt-14 pb-16 motion-safe:scroll-smooth *:pointer-events-auto"
                >
                    {shows.map((anime, index) => (
                        <button
                            key={anime.id}
                            type="button"
                            onClick={() => goTo(index, index > current ? 1 : -1)}
                            aria-label={animeTitle(anime)}
                            aria-pressed={index === current}
                            className="h-21 w-17.5 flex-none overflow-hidden rounded-lg bg-neutral-800 opacity-60 transition hover:-translate-y-1 hover:opacity-100 focus-visible:opacity-100
                                aria-pressed:-translate-y-1.5 aria-pressed:scale-104 aria-pressed:opacity-100 aria-pressed:shadow-[0_0_0_3px_#fff,0_14px_40px_oklch(from_var(--c)_.6_.18_h/.9)]
                                md:h-18 md:w-auto md:min-w-21 md:flex-1"
                        >
                            <img src={anime.image ?? undefined} alt="" draggable={false} className="size-full object-cover object-[50%_25%]" />
                        </button>
                    ))}
                </div>
            </div>
        </section>
    );
}
