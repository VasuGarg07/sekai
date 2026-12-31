import { useRef } from "react";
import { useInfiniteScroll } from "../../hooks/useInfiniteScroll";
import LoadingState from "../../ui/LoadingState";

interface LoadMoreProps {
    onLoadMore: () => void;
    isFetching: boolean;
}

export function LoadMore({ onLoadMore, isFetching }: LoadMoreProps) {
    const ref = useRef<HTMLDivElement | null>(null);
    useInfiniteScroll(ref, onLoadMore, isFetching, true);

    return <div ref={ref}><LoadingState text="Loading more…" size="section" /></div>;
}
