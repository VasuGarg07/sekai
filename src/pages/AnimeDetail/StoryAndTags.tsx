import { IconText } from "../../ui/IconText";
import { BookOpen, Eye, EyeOff, Tags } from "../../ui/svgIcons";
import { useState } from "react";
import type { AnimeDetail, AnimeTag } from "../../shared/interfaces";
import { NO_SYNOPSIS } from "../../shared/labels";

const isSpoiler = (tag: AnimeTag) => tag.isGeneralSpoiler || tag.isMediaSpoiler;

export default function StoryAndTags({ anime }: { anime: AnimeDetail }) {
    const [showSpoilers, setShowSpoilers] = useState(false);
    const spoilerCount = anime.tags.filter(isSpoiler).length;
    const visibleTags = showSpoilers ? anime.tags : anime.tags.filter(tag => !isSpoiler(tag));

    return (
        <div className="edge grid gap-x-17.5 gap-y-7.5 pt-10 md:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
            <section>
                <h2 className="mb-3 text-2xl font-bold"><IconText icon={BookOpen}>Story</IconText></h2>
                <p className="max-w-[68ch] text-[1.0625rem] leading-[1.65] whitespace-pre-line wrap-anywhere md:text-lg">
                    {anime.synopsis || NO_SYNOPSIS}
                </p>
            </section>

            {anime.tags.length > 0 && (
                <section>
                    <h2 className="mb-3 text-2xl font-bold"><IconText icon={Tags}>Tags</IconText></h2>
                    <ul className="flex flex-wrap gap-2">
                        {visibleTags.map(tag => <li key={tag.name} className="pill">{tag.name}</li>)}
                    </ul>
                    {spoilerCount > 0 && (
                        <button
                            type="button"
                            aria-expanded={showSpoilers}
                            onClick={() => setShowSpoilers(!showSpoilers)}
                            className="mt-2 min-h-11 font-bold underline underline-offset-4"
                        >
                            <IconText icon={showSpoilers ? EyeOff : Eye}>
                                {showSpoilers ? "Hide" : "Show"} {spoilerCount} spoiler {spoilerCount === 1 ? "tag" : "tags"}
                            </IconText>
                        </button>
                    )}
                </section>
            )}
        </div>
    );
}
