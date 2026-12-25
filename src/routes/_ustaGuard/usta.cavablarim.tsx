import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { MessageSquareText } from "lucide-react";

import { useAuth } from "@/components/auth-context";
import { ContactActions } from "@/components/contact-actions";
import { QueryView } from "@/components/list-loading";
import { MasterDashboard, ResponseStatusBadge } from "@/components/master-dashboard";
import { myResponsesQuery } from "@/lib/queries";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_ustaGuard/usta/cavablarim")({
  head: () => ({
    meta: [
      { title: "Cavablarım — usta kabineti | Usta Tap" },
      {
        name: "description",
        content:
          "Göndərdiyiniz cavabların statusunu izləyin və sizi seçən sakinlərlə əlaqə saxlayın.",
      },
      { property: "og:title", content: "Cavablarım — usta kabineti | Usta Tap" },
      {
        property: "og:description",
        content: "Cavab statuslarını izləyin və sakinlərlə əlaqə saxlayın.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MasterResponsesPage,
});

function MasterResponsesPage() {
  const { user } = useAuth();
  const query = useQuery(myResponsesQuery(user?.id ?? ""));
  return (
    <MasterDashboard>
      <section aria-labelledby="responses-title">
        <h2 id="responses-title" className="sr-only">
          Göndərilmiş cavablar
        </h2>
        <QueryView query={query}>
          {(responses) => (
            <>
              {responses.length === 0 ? (
                <div className="rounded-2xl border border-border bg-surface px-6 py-10 text-center shadow-card">
                  <span className="mx-auto grid size-24 place-items-center rounded-full bg-primary-tint text-primary">
                    <MessageSquareText className="size-10" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 font-heading text-xl font-semibold">Hələ cavabınız yoxdur</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    Təsdiqdən sonra yeni müraciətlərə cavab verdiyinizdə onlar burada görünəcək.
                  </p>
                </div>
              ) : null}
              <div className="grid gap-4 xl:grid-cols-2">
                {responses.map((response) => (
                  <article
                    key={response.id}
                    className={cn(
                      "rounded-2xl border border-border bg-surface p-5 shadow-card",
                      response.status === "selected" && "border-l-4 border-l-success",
                    )}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="font-heading text-lg font-semibold">{response.title}</h3>
                        <p className="mt-1 text-sm text-muted-foreground">{response.place}</p>
                      </div>
                      <ResponseStatusBadge status={response.status} />
                    </div>
                    <dl className="mt-4 grid grid-cols-2 gap-3 border-y border-border py-3">
                      <div>
                        <dt className="text-xs text-muted-foreground">Təklifiniz</dt>
                        <dd className="mt-1 text-sm font-semibold">{response.price}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-muted-foreground">Vaxt</dt>
                        <dd className="mt-1 text-sm font-semibold">{response.arrival}</dd>
                      </div>
                    </dl>
                    {response.status === "selected" ? (
                      <div className="mt-4 rounded-xl bg-success-tint p-4 text-success-ink">
                        <p className="mb-3 text-center text-xs">
                          Sakin sizi seçdiyi üçün əlaqə məlumatı açıldı.
                        </p>
                        <ContactActions requestId={response.requestId} />
                      </div>
                    ) : (
                      <p className="mt-4 text-sm text-muted-foreground">
                        {response.status === "pending"
                          ? "Sakinin seçimi gözlənilir."
                          : response.status === "other"
                            ? "Sakin bu müraciət üçün başqa usta seçib."
                            : "Bu müraciət artıq bağlanıb."}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            </>
          )}
        </QueryView>
      </section>
    </MasterDashboard>
  );
}
