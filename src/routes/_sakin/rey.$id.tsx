import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { CheckCircle2, Star } from "lucide-react";

import { ActionButton } from "@/components/action-button";
import { FlowActionBar } from "@/components/mobile-layout";
import { PageHero } from "@/components/page-hero";
import { ResidentRequestView } from "@/components/resident-request";
import { StepProgress } from "@/components/step-progress";
import { useAction } from "@/components/toast-context";
import { unwrap } from "@/lib/queries";
import { canSubmitReview } from "@/lib/request-rules";
import { supabase } from "@/lib/supabase";
import type { ResidentRequest } from "@/lib/usta-data";
import { cn } from "@/lib/utils";

const RATING_LABELS = ["Ulduz seçin", "Pis", "Zəif", "Normal", "Yaxşı", "Əla"] as const;

export const Route = createFileRoute("/_sakin/rey/$id")({
  head: () => ({
    meta: [
      { title: "Rəy yaz | Usta Tap" },
      {
        name: "description",
        content: "Görülən təmir işini 1–5 ulduzla qiymətləndirin və digər sakinlərə kömək edin.",
      },
    ],
  }),
  component: ReviewPage,
});

function ReviewPage() {
  const { id } = Route.useParams();
  return (
    <ResidentRequestView id={id}>
      {(request) =>
        request.status === "completed" ? (
          <ReviewForm request={request} />
        ) : (
          <Navigate to="/muracietlerim" search={{ id }} />
        )
      }
    </ResidentRequestView>
  );
}

function ReviewForm({ request }: { request: ResidentRequest }) {
  const { busy, run } = useAction();
  const [rating, setRating] = useState(0);
  const [text, setText] = useState("");
  const submitted = request.review !== null;

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmitReview(rating)) return;
    void run(() =>
      unwrap(
        supabase.rpc("submit_review", {
          p_request_id: request.id,
          p_rating: rating,
          p_body: text,
        }),
      ),
    );
  };
  return (
    <main className="page-enter pb-24 md:pb-0">
      <PageHero
        title={submitted ? "Rəyiniz üçün təşəkkür edirik" : "Görülən işi qiymətləndirin"}
        description="Təcrübəniz digər sakinlərin doğru usta seçməsinə kömək edir."
      />
      <div className="page-container relative -mt-12 pb-12">
        <StepProgress step={5} />
        <div className="mx-auto mt-6 max-w-[560px] rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-8">
          {submitted ? (
            <div className="text-center">
              <div className="mx-auto grid size-24 place-items-center rounded-full bg-primary-tint text-primary">
                <CheckCircle2 className="size-10" aria-hidden="true" />
              </div>
              <h2 className="mt-6 font-heading text-[28px] font-semibold leading-[35px]">
                Təşəkkür edirik!
              </h2>
              <p className="mt-3 text-base text-muted-foreground">
                Rəyiniz ustanın profilində görünəcək.
              </p>
              <div className="mt-7 grid gap-3">
                <ActionButton fullWidth asChild>
                  <Link to="/muraciet-yarat" search={{}}>
                    Yeni müraciət yarat
                  </Link>
                </ActionButton>
                <ActionButton fullWidth variant="secondary" asChild>
                  <Link to="/muracietlerim">Müraciətlərimə qayıt</Link>
                </ActionButton>
              </div>
            </div>
          ) : (
            <>
              <h2 className="font-heading text-[28px] font-semibold leading-[35px]">
                Ustanın işini qiymətləndirin
                {request.selectedOffer ? `: ${request.selectedOffer.master.name}` : ""}
              </h2>
              <p className="mt-3 text-base leading-[26px] text-muted-foreground">
                Rəyiniz digər sakinlərə usta seçməkdə kömək edir.
              </p>
              <form onSubmit={submit} className="mt-7">
                <fieldset>
                  <legend className="sr-only">Ustanı ulduzla qiymətləndirin</legend>
                  <div
                    className="flex justify-between gap-1"
                    role="group"
                    aria-label="Ulduz reytinqi"
                  >
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setRating(value)}
                        className="grid size-11 place-items-center rounded-lg"
                        aria-label={`${value} ulduz`}
                        aria-pressed={rating === value}
                      >
                        <Star
                          key={`${value}-${rating}`}
                          className={cn(
                            "size-8",
                            value <= rating ? "star-pop fill-accent text-accent" : "text-border",
                          )}
                          aria-hidden="true"
                        />
                      </button>
                    ))}
                  </div>
                  <p
                    className="mt-2 text-center text-sm font-medium text-foreground"
                    aria-live="polite"
                  >
                    {RATING_LABELS[rating] ?? "Ulduz seçin"}
                  </p>
                </fieldset>
                <div className="mt-7">
                  <label htmlFor="review" className="text-sm font-medium">
                    Rəyiniz{" "}
                    <span className="font-normal text-muted-foreground">(məcburi deyil)</span>
                  </label>
                  <textarea
                    id="review"
                    className="field-control mt-2"
                    placeholder="Usta vaxtında gəldimi? İş necə alındı?"
                    maxLength={500}
                    value={text}
                    onChange={(event) => setText(event.target.value)}
                    aria-describedby="review-count"
                  />
                  <p
                    id="review-count"
                    className="mt-1 text-right text-[13px] text-muted-foreground"
                  >
                    {text.length}/500
                  </p>
                </div>
                <FlowActionBar>
                  <ActionButton
                    type="submit"
                    fullWidth
                    disabled={busy || !canSubmitReview(rating)}
                    className="mt-6"
                  >
                    Rəyi göndər
                  </ActionButton>
                </FlowActionBar>
              </form>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
