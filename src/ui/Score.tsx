import { Star } from "./svgIcons";
import { formatScore } from "../shared/utilities";

export function Score({ value }: { value: number | null }) {
    if (!value) return null;
    return (
        <span className="mr-1.5 inline-flex items-baseline gap-1 font-bold text-amber-300">
            <Star className="size-[1em] self-center" aria-hidden="true" />
            <span className="sr-only">Score </span>
            {formatScore(value)}
        </span>
    );
}
