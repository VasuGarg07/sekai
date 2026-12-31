import { Play } from "../../ui/svgIcons";
import { useState } from "react";
import type { AnimeTrailer } from "../../shared/interfaces";

const focusPlayer = (player: HTMLIFrameElement | null) => player?.focus();

const TrailerPoster = ({ thumbnail, label }: { thumbnail: string; label: string }) => (
    <>
        <img src={thumbnail} alt="" loading="lazy" className="size-full object-cover transition-transform duration-600 group-hover:scale-104" />
        <span className="absolute inset-0 bg-linear-to-b from-transparent from-50% to-black/80" />
        <span className="absolute bottom-3.5 left-3.5 flex items-center gap-4 font-bold md:bottom-6 md:left-6.5 md:text-lg">
            <span className="grid size-12 place-items-center rounded-full bg-accent-solid shadow-[0_0_40px_var(--color-accent-solid)] md:size-15.5">
                <Play className="ml-1 size-5 md:size-6" aria-hidden="true" />
            </span>
            {label}
        </span>
    </>
);

export default function Trailer({ trailer }: { trailer: AnimeTrailer }) {
    const [isPlaying, setIsPlaying] = useState(false);
    const id = encodeURIComponent(trailer.id);

    return (
        <section id="trailer" aria-label="Trailer" className="edge pt-14 pb-2.5">
            <div className="tip-in relative mx-auto aspect-video max-w-250 overflow-hidden rounded-2xl outline-offset-3 outline-accent-400 shadow-[0_0_150px_oklch(from_var(--c)_.6_.18_h/.6),0_40px_80px_#000] has-focus-visible:outline-3">
                {trailer.site !== "youtube" ? (
                    <a
                        href={`https://www.dailymotion.com/video/${id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group block size-full"
                    >
                        <TrailerPoster thumbnail={trailer.thumbnail} label="Watch on Dailymotion" />
                    </a>
                ) : isPlaying ? (
                    <iframe
                        ref={focusPlayer}
                        src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`}
                        title="Trailer"
                        className="size-full"
                        allow="autoplay; encrypted-media; picture-in-picture"
                        allowFullScreen
                    />
                ) : (
                    <button type="button" onClick={() => setIsPlaying(true)} className="group block size-full">
                        <TrailerPoster thumbnail={trailer.thumbnail} label="Play trailer" />
                    </button>
                )}
            </div>
        </section>
    );
}
