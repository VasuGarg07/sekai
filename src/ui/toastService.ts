import type { ToastAction, ToastType } from "../shared/interfaces";

type AddToast = (message: string, type: ToastType, action?: ToastAction) => void;

class ToastService {
    private addToast: AddToast | null = null;

    _setAddToast(fn: AddToast) {
        this.addToast = fn;
    }

    success(message: string, action?: ToastAction) {
        this.addToast?.(message, 'success', action);
    }

    error(message: string, action?: ToastAction) {
        this.addToast?.(message, 'error', action);
    }

    warning(message: string, action?: ToastAction) {
        this.addToast?.(message, 'warning', action);
    }

    info(message: string, action?: ToastAction) {
        this.addToast?.(message, 'info', action);
    }
}

export const toastService = new ToastService();
