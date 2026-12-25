import { useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, CircleAlert } from "lucide-react";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { errorMessage } from "@/lib/errors";
import { cn } from "@/lib/utils";

interface Toast {
  message: string;
  isError: boolean;
}

interface ToastContextValue {
  toast: Toast | null;
  showToast: (message: string) => void;
  showError: (message: string) => void;
  dismissToast: () => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(null), toast.isError ? 8000 : 4000);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const value = useMemo<ToastContextValue>(
    () => ({
      toast,
      showToast: (message) => setToast({ message, isError: false }),
      showError: (message) => setToast({ message, isError: true }),
      dismissToast: () => setToast(null),
    }),
    [toast],
  );
  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>;
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used within ToastProvider");
  return context;
}

/**
 * Runs a change in the database: reloads what is on screen when it works, tells the user why when
 * it does not. Resolves to true on success.
 */
export function useAction() {
  const queryClient = useQueryClient();
  const { showToast, showError } = useToast();
  const [busy, setBusy] = useState(false);

  const run = async (action: () => PromiseLike<unknown>, success?: string): Promise<boolean> => {
    setBusy(true);
    try {
      await action();
      await queryClient.invalidateQueries();
      if (success) showToast(success);
      return true;
    } catch (error) {
      showError(errorMessage(error));
      return false;
    } finally {
      setBusy(false);
    }
  };
  return { busy, run };
}

export function ToastView() {
  const { toast, dismissToast } = useToast();
  if (!toast) return null;
  const Icon = toast.isError ? CircleAlert : CheckCircle2;

  return (
    <div
      className="pointer-events-none fixed inset-x-4 bottom-[calc(84px+env(safe-area-inset-bottom))] z-[70] flex justify-center sm:inset-x-auto sm:bottom-auto sm:right-6 sm:top-20 sm:justify-end"
      aria-live="polite"
    >
      <div
        className={cn(
          "pointer-events-auto flex w-full max-w-xl items-start gap-3 rounded-xl border border-l-4 bg-surface p-4 shadow-card",
          toast.isError
            ? "border-error text-error"
            : "border-success-border border-l-success text-success-ink",
        )}
        role={toast.isError ? "alert" : "status"}
      >
        <Icon className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
        <p className="min-w-0 flex-1 text-sm leading-6">{toast.message}</p>
        <button
          type="button"
          onClick={dismissToast}
          className="min-h-11 shrink-0 rounded-lg px-2 text-sm font-medium underline underline-offset-4"
        >
          Bağla
        </button>
      </div>
    </div>
  );
}
