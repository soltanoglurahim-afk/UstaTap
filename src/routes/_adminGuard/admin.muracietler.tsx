import { useQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { z } from "zod";

import { AdminDashboard } from "@/components/admin-dashboard";
import { StatusBadge } from "@/components/status-badge";
import { QueryView } from "@/components/list-loading";
import { adminRequestsQuery } from "@/lib/queries";
import { formatDate, timeSince, type RequestStatus } from "@/lib/usta-data";
import { cn } from "@/lib/utils";

const FILTERS = [
  { value: "all", label: "Hamısı" },
  { value: "open", label: "Açıq" },
  { value: "selected", label: "Usta seçildi" },
  { value: "completed", label: "Tamamlandı" },
  { value: "cancelled", label: "Ləğv edildi" },
  { value: "expired", label: "Vaxtı bitib" },
  { value: "unanswered", label: "Cavabsız" },
] as const;

export const Route = createFileRoute("/_adminGuard/admin/muracietler")({
  validateSearch: z.object({
    q: z.string().default("").catch(""),
    status: z.string().default("all").catch("all"),
  }),
  head: () => ({
    meta: [
      { title: "Müraciətlər — admin | Usta Tap" },
      {
        name: "description",
        content: "Bütün təmir müraciətlərini, cavab saylarını və statusları idarə edin.",
      },
      { property: "og:title", content: "Müraciətlər — admin | Usta Tap" },
      { property: "og:description", content: "Müraciətlərin statuslarını və cavablarını izləyin." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdminRequestsPage,
});

function AdminRequestsPage() {
  const { q, status } = Route.useSearch();
  const navigate = useNavigate({ from: "/admin/muracietler" });
  const query = useQuery(adminRequestsQuery);
  const safeStatus = FILTERS.some((filter) => filter.value === status) ? status : "all";
  const normalizedQuery = q.trim().toLocaleLowerCase("az");
  const requests = (query.data ?? []).filter((request) => {
    const matchesQuery = `${request.title} ${request.place}`
      .toLocaleLowerCase("az")
      .includes(normalizedQuery);
    const matchesStatus =
      safeStatus === "all" ||
      (safeStatus === "unanswered" ? request.unanswered : request.status === safeStatus);
    return matchesQuery && matchesStatus;
  });

  return (
    <AdminDashboard
      title="Müraciətlər"
      searchValue={q}
      onSearchChange={(value) =>
        void navigate({ search: (previous) => ({ ...previous, q: value }) })
      }
    >
      <div className="flex flex-wrap gap-2" role="group" aria-label="Müraciət statusu filtri">
        {FILTERS.map((filter) => (
          <button
            key={filter.value}
            type="button"
            aria-pressed={safeStatus === filter.value}
            onClick={() =>
              void navigate({ search: (previous) => ({ ...previous, status: filter.value }) })
            }
            className={cn(
              "min-h-11 rounded-full border px-4 text-sm font-medium",
              safeStatus === filter.value
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-surface text-muted-foreground",
            )}
          >
            {filter.label}
          </button>
        ))}
      </div>

      <section
        className="mt-5 hidden overflow-hidden rounded-xl border border-border bg-surface shadow-card md:block"
        aria-label="Müraciətlərin cədvəli"
      >
        <table className="w-full text-left">
          <thead className="bg-background text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Başlıq</th>
              <th className="px-4 py-3">Sahə · Rayon</th>
              <th className="px-4 py-3">Tarix</th>
              <th className="px-4 py-3">Cavab</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((request) => (
              <tr key={request.id} className="border-t border-border">
                <td className="px-4 py-4 text-sm font-semibold">{request.title}</td>
                <td className="px-4 py-4 text-sm text-muted-foreground">{request.place}</td>
                <td className="px-4 py-4 text-sm text-muted-foreground">
                  {formatDate(request.createdAt)}
                </td>
                <td className="px-4 py-4 text-sm">{request.responseCount}</td>
                <td className="px-4 py-4">
                  <RequestAdminStatus request={request} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="mt-5 space-y-3 md:hidden" aria-label="Müraciət kartları">
        {requests.map((request) => (
          <article
            key={request.id}
            className="rounded-2xl border border-border bg-surface p-4 shadow-card"
          >
            <h2 className="font-heading text-lg font-semibold">{request.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{request.place}</p>
            <p className="mt-3 text-sm">
              {formatDate(request.createdAt)} · {request.responseCount} cavab
            </p>
            <div className="mt-3">
              <RequestAdminStatus request={request} />
            </div>
          </article>
        ))}
      </section>
      {query.data ? null : <QueryView query={query}>{() => null}</QueryView>}
      {query.data && requests.length === 0 ? (
        <p className="mt-5 rounded-xl border border-border bg-surface p-8 text-center text-sm text-muted-foreground">
          Bu filtrə uyğun müraciət tapılmadı.
        </p>
      ) : null}
    </AdminDashboard>
  );
}

function RequestAdminStatus({
  request,
}: {
  request: { unanswered: boolean; createdAt: string; status: RequestStatus };
}) {
  if (request.unanswered) {
    return (
      <span className="rounded-full border border-urgent-border bg-accent-tint px-2.5 py-1 text-xs font-semibold text-accent-ink">
        Cavabsız · {timeSince(request.createdAt)}
      </span>
    );
  }
  return <StatusBadge status={request.status} />;
}
