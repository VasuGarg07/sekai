import { useState } from "react";
import { Download, Loader2 } from "../../ui/svgIcons";
import { SectionLayout } from "./SectionLayout";
import { WatchlistExporter } from "../../shared/download";
import { fetchEntireWatchList } from "../../shared/firestore";
import { hydrateWatchlist } from "../../shared/watchlistHydration";
import { useAppSelector } from "../../store/reduxHooks";
import { toastService } from "../../ui/toastService";

type ExportFormat = "csv" | "json" | "xml";

const EXPORT_FORMATS: ExportFormat[] = ["csv", "json", "xml"];

const EXPORTERS: Record<ExportFormat, (items: Parameters<typeof WatchlistExporter.toCSV>[0]) => void> = {
    csv: WatchlistExporter.toCSV,
    json: WatchlistExporter.toJSON,
    xml: WatchlistExporter.toXML,
};

export const ExportWatchlist = () => {
    const uid = useAppSelector(state => state.auth.user?.uid);
    const [exporting, setExporting] = useState<ExportFormat | null>(null);

    const handleExport = async (format: ExportFormat) => {
        if (!uid || exporting) return;
        setExporting(format);
        try {
            const entries = await fetchEntireWatchList(uid);
            if (entries.length === 0) {
                toastService.warning("Your watchlist is empty — nothing to export.");
                return;
            }
            const { items, refreshFailed } = await hydrateWatchlist(entries);
            if (refreshFailed) {
                toastService.warning("Couldn't reach AniList, so some details in the export may be missing.");
            }
            EXPORTERS[format](items);
            toastService.success(`Exported ${items.length} ${items.length === 1 ? "title" : "titles"} as ${format.toUpperCase()}.`);
        } catch (error) {
            console.error("Watchlist export failed:", error);
            toastService.error("Couldn't export your watchlist. Please try again.");
        } finally {
            setExporting(null);
        }
    };

    return (
        <SectionLayout
            icon={Download}
            title="Export watchlist"
            description="Download your whole watchlist as a file."
        >
            <div className="flex flex-wrap gap-2">
                {EXPORT_FORMATS.map((format) => {
                    const isBusy = exporting === format;
                    const label = format.toUpperCase();
                    return (
                        <button
                            key={format}
                            type="button"
                            onClick={() => handleExport(format)}
                            disabled={exporting !== null}
                            aria-label={isBusy ? `Preparing ${label} download` : `Download as ${label}`}
                            className="btn btn-secondary px-4"
                        >
                            {isBusy
                                ? <Loader2 className="size-4.5 animate-spin" aria-hidden="true" />
                                : <Download className="size-4.5" aria-hidden="true" />}
                            {label}
                        </button>
                    );
                })}
            </div>
        </SectionLayout>
    );
};
