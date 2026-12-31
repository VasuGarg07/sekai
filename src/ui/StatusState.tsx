import type { ReactNode } from "react";

interface StatusStateProps {
    title: string;
    message?: ReactNode;
    image?: string;
    tone?: "neutral" | "error";
    actions?: ReactNode;
    size?: "page" | "section";
}

const lights = {
    neutral: "bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--color-accent-solid)_42%,transparent),transparent)]",
    error: "bg-[radial-gradient(closest-side,#b91c1c88,transparent)]",
};

export default function StatusState({ title, message, image, tone = "neutral", actions, size = "page" }: StatusStateProps) {
    const isPage = size === "page";

    return (
        <div
            role={tone === "error" ? "alert" : "status"}
            className={`flex w-full flex-col items-center justify-center overflow-hidden px-6 text-center ${lights[tone]} ${isPage ? "min-h-[60vh] py-12" : "py-10"}`}
        >
            {image && <img src={image} alt="" className={`mb-4 object-contain ${isPage ? "h-48" : "h-32"}`} />}
            <h2 className="text-2xl font-bold text-balance sm:text-3xl">{title}</h2>
            {message && <p className="mt-2 max-w-md text-neutral-300">{message}</p>}
            {actions && <div className="mt-6 flex flex-wrap justify-center gap-3">{actions}</div>}
        </div>
    );
}
