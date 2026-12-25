import { useQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { CircleAlert, Star } from "lucide-react";
import { z } from "zod";

import { ActionButton } from "@/components/action-button";
import { AdminDashboard } from "@/components/admin-dashboard";
import { QueryView } from "@/components/list-loading";
import { useAction } from "@/components/toast-context";
import { complaintsQuery, unwrap } from "@/lib/queries";
import { supabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_adminGuard/admin/sikayetler")({
  validateSearch: z.object({ q: z.string().default("").catch("") }),
  head: () => ({
    meta: [
      { title: "Şikayətlər — admin | Usta Tap" },
      {
        name: "description",
        content:
          "Şikayət edilmiş rəyləri nəzərdən keçirin və saxlanılması və ya gizlədilməsi haqqında qərar verin.",
      },
      { property: "og:title", content: "Şikayətlər — admin | Usta Tap" },
      { property: "og:description", content: "Şikayət edilmiş rəyləri idarə edin." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ComplaintsPage,
});

function ComplaintsPage() {
  const { q } = Route.useSearch();
  const navigate = useNavigate({ from: "/admin/sikayetler" });
  const query = useQuery(complaintsQuery);
  const { busy, run } = useAction();

  const resolve = (id: string, status: "kept" | "hidden") =>
    void run(
      () => unwrap(supabase.rpc("resolve_complaint", { p_complaint_id: id, p_status: status })),
      status === "kept" ? "Rəy saxlanıldı" : "Rəy gizlədildi",
    );

  return (
    <AdminDashboard
      title="Şikayətlər"
      searchValue={q}
      onSearchChange={(value) => void navigate({ search: { q: value } })}
    >
      <QueryView query={query}>
        {(complaints) => {
          const visible = complaints.filter((item) =>
            `${item.text} ${item.reason} ${item.note} ${item.masterName} ${item.author}`
              .toLocaleLowerCase("az")
              .includes(q.trim().toLocaleLowerCase("az")),
          );
          if (visible.length === 0) {
            return (
              <div className="rounded-2xl border border-border bg-surface p-8 text-center">
                <CircleAlert className="mx-auto size-8 text-primary" aria-hidden="true" />
                <p className="mt-3 text-sm text-muted-foreground">Şikayət tapılmadı.</p>
              </div>
            );
          }
          return (
            <div className="max-w-3xl space-y-4">
              {visible.map((item) => (
                <article
                  key={item.id}
                  className={cn(
                    "rounded-2xl border p-5 shadow-card sm:p-6",
                    item.status === "pending"
                      ? "border-urgent-border bg-accent-tint"
                      : "border-border bg-surface",
                  )}
                >
                  <div className="flex gap-0.5" aria-label={`${item.rating} ulduz`}>
                    {Array.from({ length: 5 }, (_, index) => (
                      <Star
                        key={index}
                        className={
                          index < item.rating
                            ? "size-5 fill-accent text-accent"
                            : "size-5 text-border"
                        }
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <blockquote className="mt-3 break-words font-heading text-xl font-semibold">
                    “{item.text || "Mətnsiz rəy"}”
                  </blockquote>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {item.author} → {item.masterName}
                  </p>
                  <p className="mt-3 break-words text-sm leading-6">
                    <span className="font-semibold">Ustanın şikayəti:</span> {item.reason}
                    {item.note ? ` — ${item.note}` : ""}
                  </p>
                  {item.status === "pending" ? (
                    <div className="mt-5 flex flex-wrap gap-3">
                      <ActionButton
                        variant="secondary"
                        disabled={busy}
                        onClick={() => resolve(item.id, "kept")}
                      >
                        Saxla
                      </ActionButton>
                      <ActionButton
                        variant="secondary"
                        disabled={busy}
                        onClick={() => resolve(item.id, "hidden")}
                      >
                        Gizlət
                      </ActionButton>
                    </div>
                  ) : (
                    <p className="mt-4 text-sm font-semibold text-success-ink">
                      {item.status === "kept" ? "Rəy saxlanıldı" : "Rəy gizlədildi"}
                    </p>
                  )}
                </article>
              ))}
            </div>
          );
        }}
      </QueryView>
    </AdminDashboard>
  );
}
