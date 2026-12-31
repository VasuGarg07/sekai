import { ShowcaseStrip } from "../../components/ShowcaseStrip";

export default function AnimeShowcase() {
    return (
        <>
            <ShowcaseStrip title="Top airing" path="/top-airing" sort={["TRENDING_DESC"]} status="RELEASING" />
            <ShowcaseStrip title="Most popular" path="/popular" sort={["POPULARITY_DESC"]} />
            <ShowcaseStrip title="Most favourite" path="/favourite" sort={["FAVOURITES_DESC"]} />
            <ShowcaseStrip title="Latest completed" path="/completed" sort={["END_DATE_DESC"]} status="FINISHED" />
        </>
    );
}
