interface LoadingStateProps {
    text?: string;
    size?: "page" | "section";
}

const LoadingState = ({ text = 'Loading…', size = "page" }: LoadingStateProps) => (
    <div role="status" className={`flex flex-col items-center justify-center gap-4 px-6 ${size === "page" ? "min-h-[60vh] py-12" : "py-10"}`}>
        <div className="size-14 animate-spin rounded-full border-5 border-white/15 border-t-accent-solid drop-shadow-[0_0_12px_var(--color-accent-solid)]" />
        <p className="font-medium text-neutral-300">{text}</p>
    </div>
);

export default LoadingState;
