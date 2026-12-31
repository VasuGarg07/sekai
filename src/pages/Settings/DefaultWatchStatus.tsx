import { IconText } from "../../ui/IconText";
import { WATCH_STATUS_ICONS } from "../../ui/icons";
import { Eye } from "../../ui/svgIcons";
import { useUpdatePreferences } from "../../hooks/useUpdatePreferences";
import { useAppSelector } from "../../store/reduxHooks";
import type { WatchStatus } from "../../shared/interfaces";
import { SectionLayout } from "./SectionLayout";
import { WATCH_STATUS_LABELS } from "../../shared/constants";

const WATCH_STATUS_ORDER: WatchStatus[] = ["watching", "on-hold", "plan-to-watch", "dropped", "completed", "rewatch"];
const WATCH_STATUS_OPTIONS = WATCH_STATUS_ORDER.map(value => ({ value, label: WATCH_STATUS_LABELS[value] }));

export const DefaultWatchStatus = () => {
    const { update, isPending } = useUpdatePreferences();
    const currentStatus = useAppSelector(
        (state) => state.preferences.default_watch_status
    );

    const handleChange = (option: { value: WatchStatus; label: string }) => {
        if (isPending || option.value === currentStatus) return;
        update({ default_watch_status: option.value }, {
            success: `Default watch status set to ${option.label}.`,
            error: "Couldn't save your default watch status. It has been changed back.",
        });
    };

    return (
        <SectionLayout
            icon={Eye}
            title="Default watch status"
            description="The status a show gets when you add it to your watchlist."
        >
            <div className="flex flex-wrap gap-2">
                {WATCH_STATUS_OPTIONS.map((option) => (
                    <button
                        key={option.value}
                        type="button"
                        disabled={isPending}
                        aria-pressed={currentStatus === option.value}
                        onClick={() => handleChange(option)}
                        className="pill min-h-11 px-4"
                    >
                        <IconText icon={WATCH_STATUS_ICONS[option.value]}>{option.label}</IconText>
                    </button>
                ))}
            </div>
        </SectionLayout>
    );
};
