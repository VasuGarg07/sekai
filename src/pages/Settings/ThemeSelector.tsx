import { Palette } from "../../ui/svgIcons";
import { useUpdatePreferences } from "../../hooks/useUpdatePreferences";
import { useAppSelector } from "../../store/reduxHooks";
import { SectionLayout } from "./SectionLayout";
import { AVAILABLE_THEMES } from "../../shared/constants";

export const ThemeSelector = () => {
    const { update, isPending } = useUpdatePreferences();
    const app_theme = useAppSelector((state) => state.preferences.app_theme);

    const handleThemeChange = (themeName: string) => {
        if (isPending || themeName === app_theme) return;
        const label = AVAILABLE_THEMES.find(t => t.name === themeName)?.label ?? themeName;
        update({ app_theme: themeName }, {
            success: `Theme changed to ${label}.`,
            error: "Couldn't save your theme. It has been changed back.",
        });
    };

    return (
        <SectionLayout
            icon={Palette}
            title="App theme"
            description="The colour of buttons and highlights."
        >
            <div className="flex flex-wrap gap-2">
                {AVAILABLE_THEMES.map((theme) => (
                    <button
                        key={theme.name}
                        type="button"
                        onClick={() => handleThemeChange(theme.name)}
                        disabled={isPending}
                        aria-pressed={app_theme === theme.name}
                        className="flex min-h-11 items-center gap-2 rounded-full bg-white/10 py-1.5 pr-4 pl-2.5 font-semibold hover:bg-white/20 aria-pressed:ring-2 aria-pressed:ring-white aria-pressed:ring-inset"
                    >
                        <span className={`size-6 rounded-full ${theme.className}`} />
                        {theme.label}
                    </button>
                ))}
            </div>
        </SectionLayout>
    );
};
