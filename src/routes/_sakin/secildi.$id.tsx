import { createFileRoute, Navigate } from "@tanstack/react-router";
import { CheckCircle2 } from "lucide-react";

import { ActionButton } from "@/components/action-button";
import { CancelRequest } from "@/components/cancel-request";
import { ContactActions } from "@/components/contact-actions";
import { MasterCard } from "@/components/master-card";
import { PageHero } from "@/components/page-hero";
import { ResidentRequestView } from "@/components/resident-request";
import { StatusBadge } from "@/components/status-badge";
import { StepProgress } from "@/components/step-progress";
import { useAction } from "@/components/toast-context";
import { unwrap } from "@/lib/queries";
import { supabase } from "@/lib/supabase";
import type { ResidentRequest } from "@/lib/usta-data";

export const Route = createFileRoute("/_sakin/secildi/$id")({
  head: () => ({
    meta: [
      { title: "Usta seçildi | Usta Tap" },
      {
        name: "description",
        content:
          "Usta ilə əlaqə saxlayın, vaxtı dəqiqləşdirin və iş bitdikdən sonra müraciəti tamamlayın.",
      },
    ],
  }),
  component: SelectedMasterPage,
});

function SelectedMasterPage() {
  const { id } = Route.useParams();
  return (
    <ResidentRequestView id={id}>
      {(request) =>
        request.status === "selected" ? (
          <SelectedMaster request={request} />
        ) : request.status === "completed" ? (
          <Navigate to="/rey/$id" params={{ id }} />
        ) : (
          <Navigate to="/muracietlerim" search={{ id }} />
        )
      }
    </ResidentRequestView>
  );
}

function SelectedMaster({ request }: { request: ResidentRequest }) {
  const { busy, run } = useAction();
  // Once the status changes, the page above moves on to the review.
  const complete = () =>
    void run(() => unwrap(supabase.rpc("complete_request", { p_request_id: request.id })));
  return (
    <main className="page-enter">
      <PageHero
        title="Usta seçildi"
        description="Vaxtı və işin detallarını birbaşa usta ilə dəqiqləşdirin."
      />
      <div className="page-container relative -mt-12 pb-12">
        <StepProgress step={4} />
        <div
          className="mt-6 flex items-start gap-3 rounded-xl border border-success-border bg-success-tint p-4 text-success-ink"
          role="status"
        >
          <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <p className="text-sm font-medium">Usta seçildi — nömrəniz ona göstərildi.</p>
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-[28px] font-semibold leading-[35px]">
              Usta ilə əlaqə saxlayın
            </h2>
            <p className="mt-2 text-muted-foreground">Növbəti addımlar sadə və açıqdır.</p>
          </div>
          <StatusBadge status="selected" />
        </div>
        <div className="mt-7 grid items-start gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(320px,1fr)]">
          <div className="max-w-xl">
            {request.selectedOffer ? (
              <MasterCard offer={request.selectedOffer} selected />
            ) : (
              <ContactActions requestId={request.id} />
            )}
          </div>
          <section
            className="rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6"
            aria-labelledby="next-steps-title"
          >
            <h2 id="next-steps-title" className="font-heading text-xl font-semibold">
              Növbəti addımlar
            </h2>
            <ol className="mt-5 space-y-4">
              {[
                "Usta ilə vaxtı dəqiqləşdirin.",
                "Ödəniş birbaşa ustaya edilir, platforma ödəniş almır.",
                "İş bitəndə «İş tamamlandı» düyməsini basın.",
              ].map((text, index) => (
                <li key={text} className="flex gap-3">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary-tint text-[13px] font-semibold text-primary-hover">
                    {index + 1}
                  </span>
                  <p className="text-[15px] leading-6 text-foreground">{text}</p>
                </li>
              ))}
            </ol>
            <ActionButton fullWidth className="mt-7" onClick={complete} disabled={busy}>
              İş tamamlandı
            </ActionButton>
          </section>
        </div>
        <div className="mt-7">
          <CancelRequest requestId={request.id} />
        </div>
      </div>
    </main>
  );
}
