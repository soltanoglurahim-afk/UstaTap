import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { LockKeyhole, Star } from "lucide-react";
import { z } from "zod";

import { ActionButton } from "@/components/action-button";
import { useAuth } from "@/components/auth-context";
import { ConfirmMasterDialog } from "@/components/confirm-master-dialog";
import { ContactActions } from "@/components/contact-actions";
import { ImageTiles } from "@/components/images";
import { QueryView } from "@/components/list-loading";
import { PageHero } from "@/components/page-hero";
import { RouteNotFound } from "@/components/route-state";
import { StepProgress } from "@/components/step-progress";
import { workImageUrl } from "@/lib/actions";
import { getInitials } from "@/lib/auth-data";
import { masterQuery, myRequestsQuery, type MasterPage } from "@/lib/queries";
import { formatRating, type Offer } from "@/lib/usta-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/usta/$id")({
  validateSearch: z.object({ muraciet: z.string().optional().catch(undefined) }),
  head: () => ({
    meta: [
      { title: "Usta profili | Usta Tap" },
      { name: "description", content: "Usta profili, xidmət sahələri və sakin rəyləri." },
      { property: "og:title", content: "Usta profili | Usta Tap" },
      { property: "og:type", content: "profile" },
    ],
  }),
  component: MasterProfilePage,
});

function MasterProfilePage() {
  const { id } = Route.useParams();
  const query = useQuery(masterQuery(id));
  if (!query.data) {
    return query.data === null ? (
      <RouteNotFound />
    ) : (
      <main className="page-container py-8">
        <QueryView query={query}>{() => null}</QueryView>
      </main>
    );
  }
  return <MasterProfile page={query.data} />;
}

function MasterProfile({ page: { master, workImages, reviews } }: { page: MasterPage }) {
  const { muraciet } = Route.useSearch();
  const { role, user } = useAuth();
  const [chosen, setChosen] = useState<Offer | null>(null);
  const requests = useQuery({ ...myRequestsQuery(user?.id ?? ""), enabled: role === "sakin" });
  // The page is the same for everyone; a resident who came from a request also sees the offer.
  const request = requests.data?.find((item) => item.id === muraciet);
  const offer = request?.offers.find((item) => item.master.id === master.id);
  const isSelected = offer !== undefined && request?.selectedOffer?.id === offer.id;
  const canSelect = offer !== undefined && request?.status === "open";
  const initials = getInitials(master.name);
  return (
    <main className="page-enter pb-28 lg:pb-12">
      <PageHero
        title={master.name}
        description={`${master.areas.map((area) => area.name).join(", ")} · ${master.districts.map((district) => district.name).join(", ")}`}
      />
      <div className="page-container relative -mt-12">
        {canSelect ? <StepProgress step={3} /> : null}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-5 shadow-card">
          <div className="flex items-center gap-4">
            <div
              className={cn(
                "grid size-16 shrink-0 place-items-center rounded-full bg-primary-tint font-heading text-xl font-bold text-primary-hover",
                isSelected && "selected-ring ring-3 ring-success",
              )}
              aria-hidden="true"
            >
              {initials}
            </div>
            <div>
              <h2 className="font-heading text-xl font-semibold">{master.name}</h2>
              {master.rating === null ? (
                <p className="mt-1 text-sm text-muted-foreground">Yeni usta · Hələ rəy yoxdur</p>
              ) : (
                <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
                  <Star className="size-4 fill-accent text-accent" aria-hidden="true" />
                  {formatRating(master.rating)} · {master.reviewCount} rəy
                </p>
              )}
            </div>
          </div>
          {master.status === "approved" ? (
            <span className="rounded-full border border-success-border bg-success-tint px-3 py-1.5 text-xs font-semibold text-success-ink">
              Admin tərəfindən təsdiqlənib
            </span>
          ) : null}
        </div>

        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="min-w-0 rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6">
            {master.bio ? (
              <section className="mb-7">
                <h2 className="section-label">Haqqında</h2>
                <p className="mt-3 break-words text-[15px] leading-6">{master.bio}</p>
              </section>
            ) : null}
            <section>
              <h2 className="section-label">Sahələr</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {master.areas.map((area) => (
                  <span
                    key={area.id}
                    className="rounded-full border border-border bg-background px-3 py-1.5 text-sm"
                  >
                    {area.name}
                  </span>
                ))}
              </div>
            </section>
            <section className="mt-7">
              <h2 className="section-label">Rayonlar</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {master.districts.map((district) => (
                  <span
                    key={district.id}
                    className="rounded-full border border-border bg-background px-3 py-1.5 text-sm"
                  >
                    {district.name}
                  </span>
                ))}
              </div>
            </section>
            <section className="mt-7">
              <h2 className="section-label">Gördüyü işlər</h2>
              <div className="mt-3 flex snap-x gap-3 overflow-x-auto pb-2 lg:grid lg:grid-cols-6 lg:overflow-visible">
                <ImageTiles
                  images={workImages.map((image) => ({
                    key: image.id,
                    url: workImageUrl(image.path),
                  }))}
                  className="contents [&>div]:w-36 [&>div]:shrink-0 [&>div]:snap-start lg:[&>div]:w-auto"
                />
                {workImages.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Hələ şəkil əlavə edilməyib.</p>
                ) : null}
              </div>
            </section>
            <section className="mt-8">
              <h2 className="section-label">Rəylər</h2>
              <div className="mt-3 space-y-3">
                {reviews.length === 0 ? (
                  <div className="rounded-xl border border-border bg-background p-5 text-sm text-muted-foreground">
                    Bu usta üçün hələ rəy yazılmayıb.
                  </div>
                ) : (
                  reviews.map((review) => (
                    <article
                      key={review.id}
                      className="rounded-xl border border-border bg-surface p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm font-semibold">{review.author}</h3>
                        <div className="flex gap-0.5" aria-label={`${review.rating} ulduz`}>
                          {Array.from({ length: 5 }, (_, starIndex) => (
                            <Star
                              key={starIndex}
                              className={
                                starIndex < review.rating
                                  ? "size-4 fill-accent text-accent"
                                  : "size-4 text-border"
                              }
                              aria-hidden="true"
                            />
                          ))}
                        </div>
                      </div>
                      <p className="mt-2 text-sm leading-6">
                        {review.text || "Ulduzla qiymətləndirib."}
                      </p>
                      {review.reply ? (
                        <p className="mt-3 border-l-2 border-primary pl-3 text-[13px] leading-5 text-muted-foreground">
                          <span className="font-medium">Usta:</span> {review.reply}
                        </p>
                      ) : null}
                    </article>
                  ))
                )}
              </div>
            </section>
          </div>

          <aside className="rounded-2xl border border-border bg-surface p-5 shadow-card lg:sticky lg:top-24">
            {offer ? (
              <>
                <h2 className="font-heading text-lg font-semibold">Müraciətinizə cavabı</h2>
                <dl className="mt-4 grid grid-cols-2 gap-3 border-y border-border py-4">
                  <div>
                    <dt className="text-[13px] text-muted-foreground">Qiymət aralığı</dt>
                    <dd className="mt-1 font-semibold">{offer.price}</dd>
                  </div>
                  <div>
                    <dt className="text-[13px] text-muted-foreground">Gələ biləcəyi vaxt</dt>
                    <dd className="mt-1 font-semibold">{offer.arrival}</dd>
                  </div>
                </dl>
                {offer.message ? (
                  <blockquote className="mt-4 break-words text-[15px] italic leading-6 text-muted-foreground">
                    “{offer.message}”
                  </blockquote>
                ) : null}
                <div className="mt-5">
                  {isSelected ? (
                    <ContactActions requestId={offer.requestId} />
                  ) : (
                    <p className="flex items-start gap-2 text-sm leading-5 text-muted-foreground">
                      <LockKeyhole
                        className="mt-0.5 size-4 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                      Əlaqə məlumatı seçimdən sonra açılır.
                    </p>
                  )}
                </div>
                {canSelect ? (
                  <ActionButton
                    fullWidth
                    className="mt-5 hidden lg:flex"
                    onClick={() => setChosen(offer)}
                  >
                    Bu ustanı seç
                  </ActionButton>
                ) : null}
              </>
            ) : (
              <>
                <h2 className="font-heading text-lg font-semibold">Bu usta sizə uyğundur?</h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Müraciət yazın. Sahəsi və rayonu uyğun gələn ustalar qiymət və vaxtla cavab
                  verəcək.
                </p>
                {role === "guest" || role === "sakin" ? (
                  <ActionButton fullWidth asChild className="mt-5">
                    <Link to="/muraciet-yarat" search={{}}>
                      Müraciət yarat
                    </Link>
                  </ActionButton>
                ) : null}
              </>
            )}
          </aside>
        </div>
      </div>

      {canSelect ? (
        <div className="fixed inset-x-0 bottom-[var(--keyboard-offset,0px)] z-30 border-t border-border bg-surface p-4 pb-[calc(16px+env(safe-area-inset-bottom))] lg:hidden">
          <div className="mx-auto max-w-xl">
            <ActionButton fullWidth onClick={() => setChosen(offer)}>
              Bu ustanı seç
            </ActionButton>
          </div>
        </div>
      ) : null}
      <ConfirmMasterDialog offer={chosen} onClose={() => setChosen(null)} />
    </main>
  );
}
