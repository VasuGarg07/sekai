import { useState, useEffect, useRef, useCallback } from 'react';
import { CircleCheck, CircleX, Info, TriangleAlert, X } from "./svgIcons";
import { toastService } from './toastService';
import type { ToastAction, ToastType } from '../shared/interfaces';

interface Toast {
    id: string;
    message: string;
    type: ToastType;
    action?: ToastAction;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
    const [toasts, setToasts] = useState<Toast[]>([]);
    const timeoutsRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

    const addToast = useCallback((message: string, type: ToastType, action?: ToastAction) => {
        const id = Math.random().toString(36).substring(2, 9);
        const newToast = { id, message, type, action };

        setToasts((prev) => {
            const updated = [...prev, newToast];
            if (updated.length > 3) {
                const removedToast = prev[0];
                const timeout = timeoutsRef.current.get(removedToast.id);
                if (timeout) {
                    clearTimeout(timeout);
                    timeoutsRef.current.delete(removedToast.id);
                }
            }
            return updated.slice(-3);
        });

        const timeout = setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id));
            timeoutsRef.current.delete(id);
        }, 5000);

        timeoutsRef.current.set(id, timeout);
    }, []);

    const removeToast = (id: string) => {
        const timeout = timeoutsRef.current.get(id);
        if (timeout) {
            clearTimeout(timeout);
            timeoutsRef.current.delete(id);
        }
        setToasts((prev) => prev.filter((t) => t.id !== id));
    };

    useEffect(() => {
        toastService._setAddToast(addToast);
    }, [addToast]);

    useEffect(() => {
        const timeouts = timeoutsRef.current;
        return () => {
            timeouts.forEach((timeout) => clearTimeout(timeout));
            timeouts.clear();
        };
    }, []);

    return (
        <>
            {children}
            {toasts.length > 0 && (
                <div className="pointer-events-none fixed bottom-20 left-1/2 z-70 flex -translate-x-1/2 flex-col items-center gap-2 md:bottom-5">
                    {toasts.map((toast) => (
                        <ToastItem key={toast.id} toast={toast} onClose={() => removeToast(toast.id)} />
                    ))}
                </div>
            )}
        </>
    );
}

const TONES = {
    success: { icon: CircleCheck, color: "text-green-400" },
    error: { icon: CircleX, color: "text-red-400" },
    warning: { icon: TriangleAlert, color: "text-yellow-400" },
    info: { icon: Info, color: "text-blue-400" },
};

const ToastItem = ({ toast, onClose }: { toast: Toast; onClose: () => void }) => {
    const { action, message, type } = toast;
    const { icon: Icon, color } = TONES[type];

    return (
        <div
            role={type === "error" ? "alert" : "status"}
            className="rise-in pointer-events-auto flex min-h-11 w-90 max-w-[calc(100vw-1.5rem)] items-center gap-2 rounded-xl bg-neutral-800/95 py-1 pr-1 pl-3 text-sm font-medium shadow-[inset_0_1px_#ffffff33,0_10px_28px_#000a]"
        >
            <Icon className={`size-4.5 shrink-0 ${color}`} aria-hidden="true" />
            <span title={message} className="line-clamp-2 min-w-0 flex-1 leading-tight">{message}</span>
            {action && (
                <button
                    type="button"
                    onClick={() => {
                        action.onClick();
                        onClose();
                    }}
                    className="min-h-9 shrink-0 rounded-lg px-2.5 font-bold text-accent-300 hover:bg-white/10 max-md:min-h-11"
                >
                    {action.label}
                </button>
            )}
            <button type="button" onClick={onClose} aria-label="Close notification" className="grid size-9 shrink-0 place-items-center rounded-lg text-neutral-400 hover:bg-white/10 hover:text-white max-md:size-11">
                <X className="size-4" />
            </button>
        </div>
    );
};
