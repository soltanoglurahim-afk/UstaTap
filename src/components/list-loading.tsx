import { useQueryClient } from "@tanstack/react-query";
import { useRef, useState, type ReactNode, type TouchEvent } from "react";

import { ActionButton } from "@/components/action-button";

export function ListSkeleton({ count = 2 }: { count?: number }) {
  return (
    <div className="grid gap-4" aria-label="Siyahı yüklənir" role="status">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="rounded-2xl border border-border bg-surface p-5 shadow-card">
          <div className="flex items-center gap-3">
            <span className="size-12 animate-pulse rounded-full bg-disabled-bg" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-2/5 animate-pulse rounded bg-disabled-bg" />
              <div className="h-3 w-3/5 animate-pulse rounded bg-disabled-bg" />
            </div>
          </div>
          <div className="mt-5 h-20 animate-pulse rounded-xl bg-disabled-bg" />
        </div>
      ))}
    </div>
  );
}

export function LoadError({ onRetry }: { onRetry: () => unknown }) {
  return (
    <div
      className="rounded-2xl border border-border bg-surface p-8 text-center shadow-card"
      role="alert"
    >
      <p className="font-heading text-xl font-semibold">Məlumat yüklənmədi</p>
      <p className="mt-2 text-sm text-muted-foreground">
        İnternetinizi yoxlayıb yenidən cəhd edin.
      </p>
      <ActionButton className="mt-5" onClick={() => void onRetry()}>
        Yenidən cəhd et
      </ActionButton>
    </div>
  );
}

/** Shows the skeleton or the error of a query, and its data once there is some. */
export function QueryView<T>({
  query,
  children,
}: {
  query: { data: T | undefined; isError: boolean; refetch: () => unknown };
  children: (data: T) => ReactNode;
}) {
  if (query.data !== undefined) return children(query.data);
  return query.isError ? <LoadError onRetry={query.refetch} /> : <ListSkeleton />;
}

export function PullToRefresh({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const startY = useRef<number | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const start = (event: TouchEvent<HTMLDivElement>) => {
    if (window.scrollY <= 0) startY.current = event.touches[0]?.clientY ?? null;
  };
  const end = (event: TouchEvent<HTMLDivElement>) => {
    if (startY.current === null || refreshing) return;
    const endY = event.changedTouches[0]?.clientY ?? startY.current;
    if (endY - startY.current > 70) {
      setRefreshing(true);
      void queryClient.invalidateQueries().finally(() => setRefreshing(false));
    }
    startY.current = null;
  };

  return (
    <div onTouchStart={start} onTouchEnd={end}>
      <div
        aria-live="polite"
        className={
          refreshing
            ? "mb-3 rounded-xl bg-primary-tint p-3 text-center text-sm font-medium text-primary-hover"
            : "sr-only"
        }
      >
        {refreshing ? "Yenilənir..." : ""}
      </div>
      {children}
    </div>
  );
}
