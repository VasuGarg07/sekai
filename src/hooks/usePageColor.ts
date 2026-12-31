import { useEffect } from "react";

export function usePageColor(color?: string | null) {
    useEffect(() => {
        const page = document.querySelector<HTMLElement>(".page-light");
        if (!page || !color) return;
        page.style.setProperty("--c", color);
        return () => { page.style.removeProperty("--c"); };
    }, [color]);
}
