import { useEffect } from "react";

const PROPERTIES = ["--mx", "--my", "--tx", "--ty", "--lit"];

export function useCursorLight() {
    useEffect(() => {
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        let current: HTMLElement | null = null;

        const clear = () => PROPERTIES.forEach(name => current?.style.removeProperty(name));
        const handleMove = (e: PointerEvent) => {
            if (e.pointerType !== "mouse") return;
            const next = (e.target as Element).closest<HTMLElement>("[data-light]");
            if (next !== current) clear();
            current = next;
            if (!next) return;
            const box = next.getBoundingClientRect();
            const x = (e.clientX - box.left) / box.width;
            const y = (e.clientY - box.top) / box.height;
            next.style.setProperty("--mx", `${x * 100}%`);
            next.style.setProperty("--my", `${y * 100}%`);
            next.style.setProperty("--tx", String(x - 0.5));
            next.style.setProperty("--ty", String(y - 0.5));
            next.style.setProperty("--lit", "1");
        };

        document.addEventListener("pointermove", handleMove);
        return () => {
            document.removeEventListener("pointermove", handleMove);
            clear();
        };
    }, []);
}
