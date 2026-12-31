import { ShieldAlert } from "../../ui/svgIcons";
import { useUpdatePreferences } from "../../hooks/useUpdatePreferences";
import { useAppSelector } from "../../store/reduxHooks";
import { SectionLayout } from "./SectionLayout";

export const AdultMode = () => {
    const { update } = useUpdatePreferences();
    const enabled = useAppSelector((state) => state.preferences.adult_mode);

    const handleToggle = () => {
        const next = !enabled;
        update({ adult_mode: next }, {
            success: next ? "18+ Mode turned on." : "18+ Mode turned off.",
            error: "Couldn't save 18+ Mode. It has been changed back.",
        });
    };

    return (
        <SectionLayout
            icon={ShieldAlert}
            title="18+ mode"
            description="Show adult titles and genres in browse, search and recommendations. You must be 18 or older."
        >
            <button
                type="button"
                role="switch"
                aria-checked={enabled}
                aria-label="Show adult content"
                onClick={handleToggle}
                className={`h-11 w-19 rounded-full p-1 transition-colors ${enabled ? "bg-accent-solid" : "bg-zinc-600"}`}
            >
                <span className={`block size-9 rounded-full bg-white shadow-md transition-transform duration-300 ease-[cubic-bezier(.3,1.5,.5,1)] ${enabled ? "translate-x-8" : ""}`} />
            </button>
        </SectionLayout>
    );
};
