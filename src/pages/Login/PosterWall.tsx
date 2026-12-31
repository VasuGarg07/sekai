import { useAnimeList } from "../../hooks/useAnimeList";
import "./PosterWall.css";

const COLUMNS = [0, 1, 2, 3, 4];
const ROWS = [0, 1, 2, 3, 4, 5];

export default function PosterWall() {
    const { data } = useAnimeList(["POPULARITY_DESC"]);

    return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="poster-wall">
                {COLUMNS.map(column => (
                    <div key={column}>
                        {[...ROWS, ...ROWS].map((row, index) => {
                            const image = data?.items[column * ROWS.length + row]?.image;
                            return (
                                <div key={index} className="poster rounded-xl">
                                    {image && <img src={image} alt="" loading="lazy" />}
                                </div>
                            );
                        })}
                    </div>
                ))}
            </div>
            <div className="absolute inset-0 bg-[radial-gradient(circle,#0008,#000_85%)]" />
        </div>
    );
}
