import { IconText } from "../../ui/IconText";
import { Network } from "../../ui/svgIcons";
import { Link } from "react-router";
import { animePath } from "../../shared/animePath";
import type { AnimeRelation } from "../../shared/interfaces";
import { animeTitle, artStyle, formatLabel, joinFacts, statusLabel } from "../../shared/labels";

const CARD_CLASS = "grid h-full grid-cols-[96px_minmax(0,1fr)] items-center gap-4 overflow-hidden rounded-xl";

const relationLabel = (type: string) => {
    const words = type.toLowerCase().replaceAll("_", " ");
    return words.charAt(0).toUpperCase() + words.slice(1);
};

const RelationContent = ({ relationType, node }: AnimeRelation) => {
    const cover = node.coverImage.large ?? node.coverImage.extraLarge;

    return (
        <>
            <div className="aspect-2/3 bg-neutral-800">
                {cover && <img src={cover} alt="" loading="lazy" className="size-full object-cover" />}
            </div>
            <div className="grid gap-1 pr-3.5">
                <p className="text-sm text-neutral-300">{relationLabel(relationType)}</p>
                <p className="line-clamp-2 leading-tight font-bold">
                    {animeTitle({ title_english: node.title.english, title_romaji: node.title.romaji })}
                </p>
                <p className="text-sm text-neutral-300">{joinFacts(formatLabel(node.format), statusLabel(node.status))}</p>
            </div>
        </>
    );
};

export default function Relations({ relations }: { relations: AnimeRelation[] }) {
    return (
        <section className="pt-10">
            <h2 className="edge mb-2 text-2xl font-bold"><IconText icon={Network}>Relations</IconText></h2>
            <ul className="edge tip-in flex gap-3.5 overflow-x-auto pt-2 pb-4">
                {relations.map(relation => (
                    <li key={`${relation.relationType}-${relation.node.id}`} className="w-70 shrink-0 md:w-85">
                        {relation.node.type === "ANIME" ? (
                            <Link
                                viewTransition
                                to={animePath(relation.node.id)}
                                data-light
                                style={artStyle(relation.node.coverImage.color)}
                                className={`${CARD_CLASS} lit-color transition-transform duration-250 hover:-translate-y-1`}
                            >
                                <RelationContent {...relation} />
                            </Link>
                        ) : (
                            <div className={`${CARD_CLASS} bg-[#202020]`}>
                                <RelationContent {...relation} />
                            </div>
                        )}
                    </li>
                ))}
            </ul>
        </section>
    );
}
