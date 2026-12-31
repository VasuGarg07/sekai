import { LayoutGrid, LayoutList } from "./svgIcons";
import { IconText } from "./IconText";

interface ToggleButtonProps {
    showTiles: boolean;
    setShowTiles: (value: boolean) => void;
}

export default function ToggleButton({ showTiles, setShowTiles }: ToggleButtonProps) {
    return (
        <div role="group" aria-label="View" className="segmented">
            <button type="button" aria-pressed={!showTiles} onClick={() => setShowTiles(false)} className="max-md:min-h-11">
                <IconText icon={LayoutGrid}>Grid</IconText>
            </button>
            <button type="button" aria-pressed={showTiles} onClick={() => setShowTiles(true)} className="max-md:min-h-11">
                <IconText icon={LayoutList}>Tiles</IconText>
            </button>
        </div>
    );
}
