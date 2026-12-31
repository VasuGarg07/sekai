import { Search, SlidersHorizontal } from "../ui/svgIcons";
import { useDeferredValue, useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { useAnimeSearch } from "../hooks/useAnimeSearch";
import { useDismiss } from "../hooks/useDismiss";
import QuickSearchItem from "./QuickSearchItem";

const MIN_LENGTH = 3;

interface SearchBarProps {
    className?: string;
    isOpen: boolean;
    onClose: () => void;
}

const SearchBar = ({ className = "", isOpen, onClose }: SearchBarProps) => {
    const navigate = useNavigate();
    const [query, setQuery] = useState("");
    const q = useDeferredValue(query).trim();
    const formRef = useRef<HTMLFormElement | null>(null);
    const inputRef = useRef<HTMLInputElement | null>(null);
    const canSearch = q.length >= MIN_LENGTH;
    const { data: results = [], isLoading, error } = useAnimeSearch(q, canSearch);

    useEffect(() => {
        if (isOpen) inputRef.current?.focus();
    }, [isOpen]);

    const close = () => {
        setQuery("");
        onClose();
    };
    useDismiss(formRef, close, query.length > 0);

    const allResults = `/search?q=${encodeURIComponent(q)}`;
    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (!q) return;
        navigate(allResults);
        close();
    };

    const message = !canSearch ? "Type at least 3 characters to search"
        : isLoading ? "Searching…"
            : error ? error.message
                : results.length === 0 ? "No results found" : null;

    return (
        <form ref={formRef} role="search" onSubmit={handleSubmit} className={className}>
            <div className="relative">
                <Search className="pointer-events-none absolute inset-y-0 left-3.5 my-auto size-4.5 text-neutral-400" aria-hidden="true" />
                <input
                    ref={inputRef}
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search anime"
                    aria-label="Search anime"
                    autoComplete="off"
                    className="field pr-26 pl-10"
                />
                <Link
                    to="/explore"
                    onClick={close}
                    className="absolute inset-y-1.5 right-1.5 flex items-center gap-1.5 rounded-md bg-white/12 px-2.5 text-sm font-semibold hover:bg-white/25"
                >
                    <SlidersHorizontal className="size-4" aria-hidden="true" />
                    Filters
                </Link>
            </div>

            {q && (
                <div className="open-in glass absolute inset-x-2 top-full mt-2 max-h-[70vh] overflow-y-auto p-2 md:left-auto md:right-0 md:w-115">
                    {message ? <p className="p-4 text-center text-neutral-300">{message}</p> : (
                        <>
                            {results.map(anime => <QuickSearchItem key={anime.id} anime={anime} onSelect={close} />)}
                            <Link to={allResults} onClick={close} className="block rounded-lg p-3 text-center font-bold hover:bg-white/10">View all results</Link>
                        </>
                    )}
                </div>
            )}
        </form>
    );
};

export default SearchBar;
