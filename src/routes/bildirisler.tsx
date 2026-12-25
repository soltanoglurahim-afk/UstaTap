import { createFileRoute } from "@tanstack/react-router";
import { Bell, ChevronRight } from "lucide-react";

import { RequireRole } from "@/components/require-role";
import { QueryView } from "@/components/list-loading";
import { useNotifications } from "@/components/notification-center";
import { timeSince } from "@/lib/usta-data";

export const Route = createFileRoute("/bildirisler")({
  head: () => ({
    meta: [
      { title: "Bildirişlər | Usta Tap" },
      {
        name: "description",
        content: "Müraciət, cavab və profil bildirişlərinizi bir yerdə izləyin.",
      },
      { property: "og:title", content: "Bildirişlər | Usta Tap" },
      { property: "og:description", content: "Usta Tap bildirişlərinizi izləyin." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: NotificationsPage,
});

function NotificationsPage() {
  return (
    <RequireRole allow={["sakin", "usta"]}>
      <NotificationsContent />
    </RequireRole>
  );
}

function NotificationsContent() {
  const { query, open } = useNotifications();
  return (
    <main className="page-container page-enter py-8 md:py-12">
      <div className="mx-auto max-w-2xl">
        <h2 className="hidden font-heading text-3xl font-semibold md:block">Bildirişlər</h2>
        <p className="mt-2 hidden text-base text-muted-foreground md:block">
          Yeniliklərə toxunaraq müvafiq səhifəyə keçin.
        </p>
        <div className="mt-6 space-y-3">
          <QueryView query={query}>
            {(items) =>
              items.length === 0 ? (
                <p className="rounded-2xl border border-border bg-surface p-8 text-center text-muted-foreground shadow-card">
                  Hələ bildiriş yoxdur.
                </p>
              ) : (
                items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => open(item)}
                    className={`flex min-h-20 w-full items-center gap-3 rounded-2xl border p-4 text-left shadow-card ${item.unread ? "border-primary-tint bg-primary-tint" : "border-border bg-surface"}`}
                  >
                    <span className="grid size-11 shrink-0 place-items-center rounded-full bg-surface text-primary">
                      <Bell className="size-5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1 text-base font-medium leading-6">
                      {item.text}
                      <span className="block text-sm font-normal text-muted-foreground">
                        {timeSince(item.createdAt)} əvvəl
                      </span>
                    </span>
                    {item.unread ? (
                      <span
                        className="size-2 shrink-0 rounded-full bg-primary"
                        aria-label="Oxunmayıb"
                      />
                    ) : null}
                    <ChevronRight
                      className="size-5 shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    />
                  </button>
                ))
              )
            }
          </QueryView>
        </div>
      </div>
    </main>
  );
}
