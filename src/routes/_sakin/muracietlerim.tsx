import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight, Star } from "lucide-react";
import { useState } from "react";
import { z } from "zod";

import { ActionButton } from "@/components/action-button";
import { useAuth } from "@/components/auth-context";
import { CancelRequest } from "@/components/cancel-request";
import { ConfirmMasterDialog } from "@/components/confirm-master-dialog";
import { RequestImages } from "@/components/images";
import { PullToRefresh, QueryView } from "@/components/list-loading";
import { MasterCard } from "@/components/master-card";
import { PageHero } from "@/components/page-hero";
import { StatusBadge } from "@/components/status-badge";
import { StepProgress } from "@/components/step-progress";
import { myRequestsQuery } from "@/lib/queries";
import { requestTitle, type Offer, type ResidentRequest } from "@/lib/usta-data";

export const Route = createFileRoute("/_sakin/muracietlerim")({
  validateSearch: z.object({ id: z.string().optional().catch(undefined) }),
  head: () => ({
    meta: [
      { title: "Müraciətlərim və usta cavabları | Usta Tap" },
      {
        name: "description",
        content: "Ustaların qiymət, vaxt və mesajlarını müqayisə edin və ən uyğun ustanı seçin.",
      },
      { property: "og:title", content: "Müraciətlərim və usta cavabları | Usta Tap" },
      {
        property: "og:description",
        content: "Ustaların qiymət, vaxt və mesajlarını müqayisə edin və ən uyğun ustanı seçin.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RequestsPage,
});

const STEP = { open: 2, selected: 4, completed: 5, cancelled: 1, expired: 1 } as const;

function RequestsPage() {
  const { user } = useAuth();
  const { id } = Route.useSearch();
  const query = useQuery(myRequestsQuery(user?.id ?? ""));

  if (!query.data) {
    return (
      <main className="page-container py-8">
        <QueryView query={query}>{() => null}</QueryView>
      </main>
    );
  }

  const request = query.data.find((item) => item.id === id) ?? query.data[0];
  if (!request) {
    return (
      <main className="page-container page-enter py-12">
        <section className="mx-auto max-w-xl rounded-2xl border border-border bg-surface p-8 text-center shadow-card">
          <h1 className="font-heading text-3xl font-semibold">Hələ müraciətiniz yoxdur</h1>
          <p className="mt-3 text-base leading-7 text-muted-foreground">
            Təmir problemini yazın, uyğun ustaların təkliflərini bir yerdə müqayisə edin.
          </p>
          <ActionButton asChild fullWidth className="mt-6">
            <Link to="/muraciet-yarat" search={{}}>
              İlk müraciəti yarat
            </Link>
          </ActionButton>
        </section>
      </main>
    );
  }

  const others = query.data.filter((item) => item !== request);
  return (
    <main className="page-enter">
      <PageHero
        title="Müraciətlərim"
        description="Qiyməti, vaxtı və rəyləri müqayisə edib sizə uyğun ustanı seçin."
      />
      <PullToRefresh>
        <div className="page-container relative -mt-12 pb-12">
          <StepProgress step={STEP[request.status]} />
          <div className="mt-6 grid items-start gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
            <div className="space-y-5 lg:sticky lg:top-24">
              <RequestSummary request={request} />
              {others.length > 0 ? <OtherRequests requests={others} /> : null}
            </div>
            <Offers request={request} />
          </div>
        </div>
      </PullToRefresh>
    </main>
  );
}

function RequestSummary({ request }: { request: ResidentRequest }) {
  return (
    <section
      className="rounded-2xl border border-border bg-surface p-5 shadow-card"
      aria-labelledby="request-summary-title"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h2 id="request-summary-title" className="font-heading text-xl font-semibold leading-7">
          {request.area} · {request.district}
        </h2>
        <StatusBadge status={request.status} />
      </div>
      {request.timing === "Təcili" ? (
        <span className="mt-3 inline-flex rounded-full border border-urgent-border bg-accent-tint px-2.5 py-1 text-[13px] font-medium text-accent-ink">
          Təcili
        </span>
      ) : null}
      <p className="mt-4 whitespace-pre-line break-words text-[15px] leading-6 text-muted-foreground">
        {request.description}
      </p>
      <RequestImages paths={request.imagePaths} className="mt-4" />
      <p className="mt-5 border-t border-border pt-4 text-sm text-muted-foreground">
        {request.matchedCount} ustaya göndərildi · {request.offers.length} cavab
      </p>
      {request.status === "open" ? (
        <>
          <p className="mt-2 text-[13px] leading-5 text-muted-foreground">
            Seçim edilməsə, müraciət 7 gündən sonra avtomatik bağlanır.
          </p>
          <CancelRequest requestId={request.id} />
        </>
      ) : null}
      {request.status === "selected" ? (
        <ActionButton asChild fullWidth className="mt-4">
          <Link to="/secildi/$id" params={{ id: request.id }}>
            Növbəti addımlar
          </Link>
        </ActionButton>
      ) : null}
      {request.review ? (
        <div className="mt-4 flex items-center gap-2 rounded-xl bg-success-tint px-3 py-2 text-sm font-medium text-success-ink">
          <Star className="size-4 fill-accent text-accent" aria-hidden="true" />
          {request.review.rating} ulduz · Rəy yazıldı
        </div>
      ) : request.status === "completed" ? (
        <ActionButton asChild fullWidth className="mt-4">
          <Link to="/rey/$id" params={{ id: request.id }}>
            Rəy yaz
          </Link>
        </ActionButton>
      ) : null}
    </section>
  );
}

function OtherRequests({ requests }: { requests: ResidentRequest[] }) {
  return (
    <section
      className="rounded-2xl border border-border bg-surface shadow-card"
      aria-labelledby="other-requests-title"
    >
      <h2 id="other-requests-title" className="px-5 py-4 text-sm font-semibold">
        Digər müraciətlərim
      </h2>
      {requests.map((item) => (
        <Link
          key={item.id}
          to="/muracietlerim"
          search={{ id: item.id }}
          className="flex items-center justify-between gap-3 border-t border-border px-5 py-4 hover:bg-primary-tint"
        >
          <span className="min-w-0">
            <span className="block truncate text-sm font-medium">
              {requestTitle(item.description)}
            </span>
            <span className="mt-1 block text-[13px] text-muted-foreground">{item.area}</span>
          </span>
          <span className="flex shrink-0 items-center gap-1">
            <StatusBadge status={item.status} />
            <ChevronRight className="size-4 text-muted-foreground" aria-hidden="true" />
          </span>
        </Link>
      ))}
    </section>
  );
}

function Offers({ request }: { request: ResidentRequest }) {
  const [chosen, setChosen] = useState<Offer | null>(null);

  if (request.status === "cancelled" || request.status === "expired") {
    return (
      <section className="rounded-2xl border border-border bg-surface p-8 text-center shadow-card">
        <h2 className="font-heading text-xl font-semibold">
          {request.status === "cancelled" ? "Müraciət ləğv edildi" : "Müraciətin vaxtı bitib"}
        </h2>
        <p className="mx-auto mt-2 max-w-md text-muted-foreground">
          Yeni problem üçün istənilən vaxt yenidən müraciət yarada bilərsiniz.
        </p>
        <ActionButton asChild className="mt-6">
          <Link to="/muraciet-yarat" search={{}}>
            Yeni müraciət yarat
          </Link>
        </ActionButton>
      </section>
    );
  }

  const isOpen = request.status === "open";
  const offers = isOpen ? request.offers : request.selectedOffer ? [request.selectedOffer] : [];
  return (
    <section aria-labelledby="master-responses-title">
      <h2 id="master-responses-title" className="mb-4 text-sm font-semibold text-foreground">
        {isOpen ? `Usta cavabları (${offers.length})` : "Seçilmiş usta"}
      </h2>
      {offers.length === 0 ? (
        <p className="rounded-2xl border border-border bg-surface p-8 text-center text-muted-foreground shadow-card">
          {!isOpen
            ? "Bu ustanın profili hazırda bağlıdır."
            : request.matchedCount > 0
              ? "Hələ cavab yoxdur. Ustalar cavab verəndə burada görünəcək."
              : "Hazırda bu sahə və rayon üzrə təsdiqlənmiş usta yoxdur. Yeni usta qoşulsa, müraciətinizi görəcək."}
        </p>
      ) : null}
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        {offers.map((offer) => (
          <MasterCard key={offer.id} offer={offer} selected={!isOpen} onSelect={setChosen} />
        ))}
      </div>
      <ConfirmMasterDialog offer={chosen} onClose={() => setChosen(null)} />
    </section>
  );
}
