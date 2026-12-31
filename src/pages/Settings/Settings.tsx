import { AccountSettings } from "./AccountSettings";
import { AdultMode } from "./AdultMode";
import { DefaultWatchStatus } from "./DefaultWatchStatus";
import { ExportWatchlist } from "./ExportWatchlist";
import { ThemeSelector } from "./ThemeSelector";

export default function Settings() {
    return (
        <div className="edge mx-auto grid max-w-5xl gap-4 py-8 md:grid-cols-2">
            <h1 className="mb-2 text-3xl font-extrabold md:col-span-2">Settings</h1>
            <AccountSettings />
            <ThemeSelector />
            <DefaultWatchStatus />
            <AdultMode />
            <ExportWatchlist />
        </div>
    );
}
