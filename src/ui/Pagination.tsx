import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "./svgIcons";
import type { ReactNode } from "react";

interface PaginationProps {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
}

export default function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
    if (totalPages <= 1) return null;

    const pages = [-2, -1, 0, 1, 2].map(step => currentPage + step).filter(page => page >= 1 && page <= totalPages);

    const pageButton = (page: number, label: string, content: ReactNode) => (
        <button
            key={label}
            type="button"
            onClick={() => onPageChange(page)}
            aria-label={label}
            aria-current={page === currentPage ? "page" : undefined}
            className={`grid h-11.5 min-w-11.5 place-items-center rounded-xl px-2.5 text-[17px] font-bold text-white ${page === currentPage
                ? "bg-accent-solid shadow-[0_0_26px_color-mix(in_srgb,var(--color-accent-solid)_70%,transparent),inset_0_1px_#ffffff66]"
                : "bg-linear-to-b from-[#333] to-[#1d1d1d] shadow-[inset_0_1px_#ffffff33] hover:from-[#4a4a4a] hover:to-[#2b2b2b]"
                }`}
        >
            {content}
        </button>
    );

    return (
        <nav aria-label="Pages" className="mt-11 flex flex-wrap justify-center gap-2">
            {currentPage > 2 && pageButton(1, "First page", <ChevronsLeft className="size-5" />)}
            {currentPage > 1 && pageButton(currentPage - 1, "Previous page", <ChevronLeft className="size-5" />)}
            {pages.map(page => pageButton(page, `Page ${page}`, page))}
            {currentPage < totalPages && pageButton(currentPage + 1, "Next page", <ChevronRight className="size-5" />)}
            {currentPage < totalPages - 1 && pageButton(totalPages, "Last page", <ChevronsRight className="size-5" />)}
        </nav>
    );
}
