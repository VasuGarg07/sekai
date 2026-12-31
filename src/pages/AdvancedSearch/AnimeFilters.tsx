import { IconText } from "../../ui/IconText";
import { ArrowUpDown, Calendar, EyeOff, Globe, Leaf, Radio, RotateCcw, SlidersHorizontal, Tags, Tv, type IconType } from "../../ui/svgIcons";
import type { ReactNode } from "react";
import { COUNTRIES, FORMATS, SEASONS, SORT_OPTIONS, STATUSES } from "../../shared/constants";
import { useGenres } from "../../hooks/useGenres";
import type { Filters } from "../../shared/interfaces";
import { toggleValue } from "./filterParams";

interface Option {
    key: string;
    label: string;
}

interface AnimeFiltersProps {
    id: string;
    filters: Filters;
    onChange: (changes: Partial<Filters>) => void;
    onReset: () => void;
}

const FILTER_ICONS: Record<string, IconType> = {
    "Sort by": ArrowUpDown, Genres: Tags, Type: Tv, "Airing status": Radio, Season: Leaf, Year: Calendar, Country: Globe,
};

const yearOptions = Array.from({ length: new Date().getFullYear() - 1979 }, (_, i) => {
    const year = String(1980 + i);
    return { key: year, label: year };
}).reverse();

const FilterGroup = ({ title, children }: { title: string; children: ReactNode }) => (
    <fieldset className="min-w-0">
        <legend className="pb-2 text-sm font-semibold text-[#b3b3b3]"><IconText icon={FILTER_ICONS[title]}>{title}</IconText></legend>
        {children}
    </fieldset>
);

interface FilterSelectProps {
    title: string;
    placeholder: string;
    options: Option[];
    value?: string | number;
    onChange: (value: string | undefined) => void;
}

const FilterSelect = ({ title, placeholder, options, value, onChange }: FilterSelectProps) => (
    <label className="grid min-w-0 gap-1.5 text-sm font-semibold text-[#b3b3b3]">
        <IconText icon={FILTER_ICONS[title]}>{title}</IconText>
        <select className="field text-base font-normal" value={value ?? ""} onChange={e => onChange(e.target.value || undefined)}>
            <option value="">{placeholder}</option>
            {options.map(({ key, label }) => <option key={key} value={key}>{label}</option>)}
        </select>
    </label>
);

interface FilterPillsProps {
    options: Option[];
    selected?: string[];
    onToggle: (key: string) => void;
}

const FilterPills = ({ options, selected, onToggle }: FilterPillsProps) => (
    <div className="flex flex-wrap gap-2">
        {options.map(({ key, label }) => (
            <button
                key={key}
                type="button"
                aria-pressed={!!selected?.includes(key)}
                onClick={() => onToggle(key)}
                className="pill max-md:min-h-11"
            >
                {label}
            </button>
        ))}
    </div>
);

export default function AnimeFilters({ id, filters, onChange, onReset }: AnimeFiltersProps) {
    const { data: genres = [] } = useGenres();

    const includeGenre = (genre: string) => onChange({
        genreIn: toggleValue(filters.genreIn, genre),
        genreNotIn: filters.genreNotIn?.filter(g => g !== genre),
    });

    const hideGenre = (genre: string) => onChange({
        genreIn: filters.genreIn?.filter(g => g !== genre),
        genreNotIn: toggleValue(filters.genreNotIn, genre),
    });

    return (
        <aside
            id={id}
            popover="auto"
            aria-label="Filters"
            className="glass fixed inset-x-0 top-auto bottom-0 hidden max-h-[86dvh] w-full content-start gap-4 overflow-y-auto overscroll-contain px-5 pt-5 text-white backdrop:bg-black/65 open:grid max-md:rounded-b-none max-md:bg-[#1c1c1c] max-md:bg-none max-md:transition-transform max-md:duration-300 max-md:starting:open:translate-y-full md:sticky md:inset-auto md:top-21 md:grid md:max-h-[calc(100dvh-6.5rem)] md:pb-5"
        >
            <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold"><IconText icon={SlidersHorizontal}>Filters</IconText></h2>
                <button type="button" onClick={onReset} className="min-h-11 px-1 font-bold hover:underline"><IconText icon={RotateCcw}>Reset</IconText></button>
            </div>

            <FilterSelect
                title="Sort by"
                placeholder="Default"
                options={SORT_OPTIONS}
                value={filters.sort?.[0]}
                onChange={sort => onChange({ sort: sort ? [sort] : undefined })}
            />

            <FilterGroup title="Genres">
                <div className="-mx-2 grid pr-1 md:max-h-68 md:overflow-y-auto">
                    {genres.map(genre => (
                        <div key={genre} className="flex rounded-lg hover:bg-white/10">
                            <button
                                type="button"
                                aria-label={`Include ${genre}`}
                                aria-pressed={!!filters.genreIn?.includes(genre)}
                                onClick={() => includeGenre(genre)}
                                className="min-h-11 flex-1 rounded-lg px-2.5 text-left font-semibold -outline-offset-3 aria-pressed:bg-accent-solid md:min-h-9"
                            >
                                {genre}
                            </button>
                            <button
                                type="button"
                                aria-label={`Hide ${genre}`}
                                aria-pressed={!!filters.genreNotIn?.includes(genre)}
                                onClick={() => hideGenre(genre)}
                                className="min-h-11 rounded-lg px-3 text-sm text-[#b3b3b3] -outline-offset-3 hover:text-white aria-pressed:bg-white aria-pressed:text-black md:min-h-9"
                            >
                                <IconText icon={EyeOff}>Hide</IconText>
                            </button>
                        </div>
                    ))}
                </div>
            </FilterGroup>

            <FilterGroup title="Type">
                <FilterPills
                    options={FORMATS}
                    selected={filters.formatIn}
                    onToggle={key => onChange({ formatIn: toggleValue(filters.formatIn, key) })}
                />
            </FilterGroup>

            <FilterGroup title="Airing status">
                <FilterPills
                    options={STATUSES}
                    selected={filters.statusIn}
                    onToggle={key => onChange({ statusIn: toggleValue(filters.statusIn, key) })}
                />
            </FilterGroup>

            <div className="grid grid-cols-2 gap-3">
                <FilterSelect title="Season" placeholder="All" options={SEASONS} value={filters.season} onChange={season => onChange({ season })} />
                <FilterSelect
                    title="Year"
                    placeholder="All"
                    options={yearOptions}
                    value={filters.year}
                    onChange={year => onChange({ year: year ? Number(year) : undefined })}
                />
            </div>

            <FilterSelect title="Country" placeholder="All" options={COUNTRIES} value={filters.country} onChange={country => onChange({ country })} />

            <button type="button" popoverTarget={id} popoverTargetAction="hide" className="btn btn-primary sticky bottom-3 mb-3 md:hidden">
                Show results
            </button>
        </aside>
    );
}
