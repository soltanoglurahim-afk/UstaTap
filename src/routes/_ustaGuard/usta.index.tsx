import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { ChevronLeft, Image, Inbox, LockKeyhole } from "lucide-react";

import { ActionButton } from "@/components/action-button";
import { useAuth } from "@/components/auth-context";
import { FormField } from "@/components/form-field";
import { RequestImages } from "@/components/images";
import { PullToRefresh, QueryView } from "@/components/list-loading";
import { MasterDashboard } from "@/components/master-dashboard";
import { MobileActionBar } from "@/components/mobile-layout";
import { useAction } from "@/components/toast-context";
import { useIsMobile } from "@/hooks/use-mobile";
import { newRequestsQuery, unwrap } from "@/lib/queries";
import { validateMasterAnswer } from "@/lib/request-rules";
import { supabase } from "@/lib/supabase";
import { ARRIVAL_DAYS, timeSince, type ArrivalDay, type MasterRequest } from "@/lib/usta-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_ustaGuard/usta/")({
  head: () => ({
    meta: [
      { title: "Yeni müraciətlər — usta kabineti | Usta Tap" },
      {
        name: "description",
        content:
          "Sahənizə və rayonunuza uyğun müraciətlərə qiymət və vaxt təklifi ilə cavab verin.",
      },
      { property: "og:title", content: "Yeni müraciətlər — usta kabineti | Usta Tap" },
      {
        property: "og:description",
        content: "Uyğun müraciətlərə qiymət və vaxt təklifi ilə cavab verin.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MasterRequestsPage,
});

function MasterRequestsPage() {
  const { user } = useAuth();
  const query = useQuery(newRequestsQuery(user?.id ?? ""));
  const [selectedId, setSelectedId] = useState("");
  const [mobileDetail, setMobileDetail] = useState(false);
  const newRequests = query.data ?? [];
  const selected = newRequests.find((request) => request.id === selectedId) ?? newRequests[0];

  useEffect(() => {
    window.dispatchEvent(new CustomEvent("usta-answer-flow", { detail: mobileDetail }));
    return () => {
      window.dispatchEvent(new CustomEvent("usta-answer-flow", { detail: false }));
    };
  }, [mobileDetail]);

  const selectRequest = (request: MasterRequest) => {
    setSelectedId(request.id);
    setMobileDetail(true);
  };

  if (!query.data)
    return (
      <MasterDashboard>
        <QueryView query={query}>{() => null}</QueryView>
      </MasterDashboard>
    );

  return (
    <MasterDashboard>
      <PullToRefresh>
        <div className="grid items-start gap-5 lg:grid-cols-[380px_minmax(0,1fr)]">
          <section
            className={cn("space-y-3", mobileDetail && "hidden lg:block")}
            aria-label="Yeni müraciətlərin siyahısı"
          >
            {newRequests.length === 0 ? (
              <div className="rounded-2xl border border-border bg-surface px-6 py-10 text-center shadow-card">
                <span className="mx-auto grid size-24 place-items-center rounded-full bg-primary-tint text-primary">
                  <Inbox className="size-10" aria-hidden="true" />
                </span>
                <h2 className="mt-5 font-heading text-xl font-semibold">
                  Hələ yeni müraciət yoxdur
                </h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Sahənizə və rayonunuza uyğun müraciət gələndə bildiriş göndərəcəyik.
                </p>
              </div>
            ) : (
              newRequests.map((request) => (
                <button
                  key={request.id}
                  type="button"
                  onClick={() => selectRequest(request)}
                  aria-pressed={selected?.id === request.id}
                  className={cn(
                    "interactive-card w-full rounded-2xl border bg-surface p-5 text-left shadow-card",
                    selected?.id === request.id ? "border-primary" : "border-border",
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="font-heading text-lg font-semibold leading-6">
                      {request.title}
                    </h2>
                    {request.timing === "Təcili" ? (
                      <span className="shrink-0 rounded-full border border-urgent-border bg-accent-tint px-2.5 py-1 text-xs font-semibold text-accent-ink">
                        Təcili
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {request.area} · {request.district}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    <span>{timeSince(request.createdAt)} əvvəl</span>
                    <span className="inline-flex items-center gap-1">
                      <Image className="size-3.5" aria-hidden="true" /> {request.imagePaths.length}{" "}
                      şəkil
                    </span>
                  </div>
                  <p className="mt-3 border-t border-border pt-3 text-xs text-muted-foreground">
                    Bu müraciətə {request.responseCount} usta cavab verib
                  </p>
                </button>
              ))
            )}
          </section>

          {selected ? (
            <section
              className={cn("min-w-0", !mobileDetail && "hidden lg:block")}
              aria-label="Seçilmiş müraciətin detalı"
            >
              <button
                type="button"
                onClick={() => setMobileDetail(false)}
                className="mb-3 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-primary-hover lg:hidden"
              >
                <ChevronLeft className="size-5" aria-hidden="true" /> Geri
              </button>
              <article className="rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-heading text-2xl font-semibold">{selected.title}</h2>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {selected.area} · {selected.district} · {timeSince(selected.createdAt)} əvvəl
                    </p>
                  </div>
                  <span
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs font-semibold",
                      selected.timing === "Təcili"
                        ? "border-urgent-border bg-accent-tint text-accent-ink"
                        : "border-border bg-background text-muted-foreground",
                    )}
                  >
                    {selected.timing}
                  </span>
                </div>
                <p className="mt-5 whitespace-pre-line break-words text-base leading-7">
                  {selected.description}
                </p>
                <RequestImages paths={selected.imagePaths} className="mt-5" />
                <p className="mt-5 flex items-start gap-2 rounded-xl bg-primary-tint p-3 text-sm leading-6 text-primary-hover">
                  <LockKeyhole className="mt-1 size-4 shrink-0" aria-hidden="true" />
                  Sakinin nömrəsi o sizi seçdikdən sonra görünəcək.
                </p>
              </article>
              <AnswerForm
                key={selected.id}
                requestId={selected.id}
                onSent={() => setMobileDetail(false)}
              />
            </section>
          ) : null}
        </div>
      </PullToRefresh>
    </MasterDashboard>
  );
}

function AnswerForm({ requestId, onSent }: { requestId: string; onSent: () => void }) {
  const { busy, run } = useAction();
  const isMobile = useIsMobile();
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const [day, setDay] = useState<ArrivalDay>("Bu gün");
  const [time, setTime] = useState("09:00");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextError = validateMasterAnswer({ min, max });
    setError(nextError);
    if (nextError) return;
    const sent = await run(
      () =>
        unwrap(
          supabase.rpc("submit_response", {
            p_request_id: requestId,
            p_price_min: Number(min),
            p_price_max: Number(max),
            p_arrival_day: day,
            p_arrival_time: time,
            p_message: message,
          }),
        ),
      "Cavabınız göndərildi. Sakin sizi seçsə, nömrəsini görəcəksiniz.",
    );
    if (sent) onSent();
  };

  return (
    <form
      onSubmit={(event) => void submit(event)}
      noValidate
      className={cn(
        "mt-5 rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6",
        isMobile && "mb-28",
      )}
    >
      <h3 className="font-heading text-xl font-semibold">Cavabınız</h3>
      <fieldset className="mt-5">
        <legend className="text-sm font-medium">Qiymət aralığı (AZN)</legend>
        <div className="mt-2 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          <label className="sr-only" htmlFor="min-price">
            Minimum qiymət
          </label>
          <input
            id="min-price"
            type="number"
            min="0"
            inputMode="numeric"
            className="field-control"
            placeholder="min"
            value={min}
            onChange={(event) => setMin(event.target.value)}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "answer-price-error" : undefined}
          />
          <span aria-hidden="true">–</span>
          <label className="sr-only" htmlFor="max-price">
            Maksimum qiymət
          </label>
          <input
            id="max-price"
            type="number"
            min="0"
            inputMode="numeric"
            className="field-control"
            placeholder="max"
            value={max}
            onChange={(event) => setMax(event.target.value)}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "answer-price-error" : undefined}
          />
        </div>
        {error ? (
          <p id="answer-price-error" className="mt-2 text-sm font-medium text-error" role="alert">
            {error}
          </p>
        ) : null}
      </fieldset>

      <fieldset className="mt-5">
        <legend className="text-sm font-medium">Gələ biləcəyi vaxt</legend>
        <div className="mt-2 grid grid-cols-3 rounded-full border border-border p-1">
          {ARRIVAL_DAYS.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setDay(option)}
              aria-pressed={day === option}
              className={cn(
                "min-h-11 rounded-full px-1 text-xs font-semibold sm:text-sm",
                day === option ? "bg-primary text-primary-foreground" : "text-muted-foreground",
              )}
            >
              {option}
            </button>
          ))}
        </div>
        <label htmlFor="arrival-time" className="sr-only">
          Saat
        </label>
        <select
          id="arrival-time"
          className="field-control mt-3"
          value={time}
          onChange={(event) => setTime(event.target.value)}
        >
          {Array.from({ length: 12 }, (_, index) => `${String(index + 9).padStart(2, "0")}:00`).map(
            (hour) => (
              <option key={hour}>{hour}</option>
            ),
          )}
        </select>
      </fieldset>

      <div className="mt-5">
        <FormField id="master-message" label="Mesaj">
          <textarea
            id="master-message"
            className="field-control"
            maxLength={300}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Sakinə qısa yazın: nəyi yoxlayacaqsınız, hissəni gətirəcəksinizmi"
            aria-describedby="master-message-count"
          />
        </FormField>
        <p id="master-message-count" className="mt-1 text-right text-[13px] text-muted-foreground">
          {message.length}/300
        </p>
      </div>
      {isMobile ? (
        <MobileActionBar>
          <ActionButton type="submit" fullWidth disabled={busy}>
            Cavab göndər
          </ActionButton>
        </MobileActionBar>
      ) : (
        <ActionButton type="submit" fullWidth className="mt-5" disabled={busy}>
          Cavab göndər
        </ActionButton>
      )}
    </form>
  );
}
