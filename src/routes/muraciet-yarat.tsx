import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Check, FileText, LockKeyhole, MessageSquare, Plus } from "lucide-react";
import { z } from "zod";

import { ActionButton } from "@/components/action-button";
import { AreaSuggestion } from "@/components/area-suggestion";
import { FormField } from "@/components/form-field";
import { AddImages, FileTiles } from "@/components/images";
import { QueryView } from "@/components/list-loading";
import { MobileRequestForm } from "@/components/mobile-request-form";
import { RequireRole } from "@/components/require-role";
import { PageHero } from "@/components/page-hero";
import { StepProgress } from "@/components/step-progress";
import { useIsMobile } from "@/hooks/use-mobile";
import { useRequestForm } from "@/hooks/use-request-form";
import { directoryQuery } from "@/lib/queries";
import { MAX_REQUEST_IMAGES } from "@/lib/request-rules";
import { TIMINGS, type Area, type NamedItem } from "@/lib/usta-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/muraciet-yarat")({
  validateSearch: z.object({ sahe: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Müraciət yarat | Usta Tap" },
      {
        name: "description",
        content: "Təmir problemini yazın, sahənizə və rayonunuza uyğun ustaların cavablarını alın.",
      },
      { property: "og:title", content: "Müraciət yarat | Usta Tap" },
      {
        property: "og:description",
        content: "Təmir problemini yazın, uyğun ustaların qiymət və vaxt təkliflərini alın.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CreateRequestPage,
});

function CreateRequestPage() {
  return (
    <RequireRole allow={["guest", "sakin"]}>
      <RequestFormLoader />
    </RequireRole>
  );
}

function RequestFormLoader() {
  const directory = useQuery(directoryQuery);
  if (!directory.data) {
    return (
      <main className="page-container py-8">
        <QueryView query={directory}>{() => null}</QueryView>
      </main>
    );
  }
  return <RequestForm {...directory.data} />;
}

function RequestForm({ areas, districts }: { areas: Area[]; districts: NamedItem[] }) {
  const isMobile = useIsMobile();
  const { sahe } = Route.useSearch();
  const state = useRequestForm({ areas, districts, areaName: sahe });
  const { form, errors, update, submit, busy, fromDraft } = state;

  if (isMobile) return <MobileRequestForm state={state} />;
  return (
    <main className="page-enter">
      <PageHero
        title="Nə təmir lazımdır?"
        description="Problemi qısa yazın. Uyğun ustalar qiymət və vaxtla cavab verəcək."
      />
      <div className="page-container relative -mt-12 pb-12">
        <StepProgress step={1} />
        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void submit();
            }}
            noValidate
            className="max-w-[680px] rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6"
          >
            {fromDraft ? (
              <p className="mb-5 rounded-xl bg-primary-tint p-4 text-sm font-medium leading-6 text-primary-hover">
                Yazdığınız müraciət saxlanılıb. Yoxlayın və göndərin.
              </p>
            ) : null}
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField
                id="area"
                label="Sahə"
                help="Əmin deyilsinizsə, «Bilmirəm» seçin"
                error={errors.area}
              >
                <select
                  id="area"
                  className={cn("field-control", !form.areaId && "text-muted-foreground")}
                  value={form.areaId ?? ""}
                  onChange={(event) => update({ areaId: Number(event.target.value) })}
                  aria-invalid={Boolean(errors.area)}
                  aria-describedby={errors.area ? "area-error" : "area-help"}
                >
                  <option value="" disabled>
                    Sahə seçin
                  </option>
                  {areas.map((area) => (
                    <option key={area.id} value={area.id}>
                      {area.name}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField id="district" label="Rayon" error={errors.district}>
                <select
                  id="district"
                  className={cn("field-control", !form.districtId && "text-muted-foreground")}
                  value={form.districtId ?? ""}
                  onChange={(event) => update({ districtId: Number(event.target.value) })}
                  aria-invalid={Boolean(errors.district)}
                  aria-describedby={errors.district ? "district-error" : undefined}
                >
                  <option value="" disabled>
                    Rayon seçin
                  </option>
                  {districts.map((district) => (
                    <option key={district.id} value={district.id}>
                      {district.name}
                    </option>
                  ))}
                </select>
              </FormField>
            </div>

            <div className="mt-5">
              <FormField id="description" label="Təsvir" error={errors.description}>
                <textarea
                  id="description"
                  className="field-control"
                  placeholder="Problemi qısa yazın"
                  value={form.description}
                  maxLength={500}
                  onChange={(event) => update({ description: event.target.value })}
                  aria-invalid={Boolean(errors.description)}
                  aria-describedby={
                    errors.description ? "description-error description-count" : "description-count"
                  }
                />
              </FormField>
              <p
                id="description-count"
                className="mt-1 text-right text-[13px] text-muted-foreground"
              >
                {form.description.length}/500
              </p>
              <AreaSuggestion
                description={form.description}
                areaId={form.areaId}
                onAccept={(areaId) => update({ areaId })}
              />
            </div>

            <fieldset className="mt-5">
              <legend className="text-sm font-medium leading-5 text-foreground">
                Şəkillər (5-ə qədər)
              </legend>
              <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5">
                <FileTiles
                  files={form.images}
                  onRemove={(index) =>
                    update({ images: form.images.filter((_, itemIndex) => itemIndex !== index) })
                  }
                  className="contents"
                />
                <AddImages
                  room={MAX_REQUEST_IMAGES - form.images.length}
                  onAdd={(files) => update({ images: [...form.images, ...files] })}
                >
                  <Plus className="size-6" aria-hidden="true" />
                  <span className="sr-only">Şəkil əlavə et</span>
                </AddImages>
              </div>
            </fieldset>

            <fieldset className="mt-6">
              <legend className="text-sm font-medium leading-5 text-foreground">
                Nə vaxt lazımdır?
              </legend>
              <div
                className="mt-2 grid grid-cols-3 rounded-full border border-border bg-surface p-1"
                role="group"
                aria-label="Müraciətin vaxtı"
              >
                {TIMINGS.map((timing) => (
                  <button
                    key={timing}
                    type="button"
                    onClick={() => update({ timing })}
                    aria-pressed={form.timing === timing}
                    className={cn(
                      "min-h-11 rounded-full px-1 text-[13px] font-semibold text-muted-foreground transition-colors sm:px-3 sm:text-sm",
                      form.timing === timing && "bg-primary text-primary-foreground",
                    )}
                  >
                    {timing}
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="mt-5">
              <FormField
                id="phone"
                label="Telefon nömrəsi"
                help="Nömrəniz ustaya yalnız onu seçdikdən sonra görünəcək."
                error={errors.phone}
              >
                <input
                  id="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  className="field-control"
                  placeholder="+994 50 123 45 67"
                  value={form.phone}
                  onChange={(event) => update({ phone: event.target.value })}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? "phone-error" : "phone-help"}
                />
              </FormField>
            </div>

            <ActionButton type="submit" fullWidth className="mt-7" disabled={busy}>
              {busy ? "Göndərilir..." : "Müraciəti göndər"}
            </ActionButton>
          </form>

          <aside className="dot-grid rounded-2xl border border-primary/15 p-5 shadow-card md:order-first lg:order-none">
            <div className="rounded-xl bg-surface p-5 shadow-card">
              <h2 className="font-heading text-xl font-semibold leading-7">Necə işləyir?</h2>
              <ol className="mt-5 space-y-5">
                {[
                  { icon: FileText, text: "Müraciət yazırsınız" },
                  { icon: MessageSquare, text: "Ustalar cavab verir" },
                  { icon: Check, text: "Ən uyğununu seçirsiniz" },
                ].map((step, index) => (
                  <li key={step.text} className="flex items-center gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary-tint text-sm font-semibold text-primary-hover">
                      <step.icon className="size-4" aria-hidden="true" />
                    </span>
                    <span className="text-[15px] font-medium text-foreground">{step.text}</span>
                  </li>
                ))}
              </ol>
              <div className="mt-6 flex items-start gap-2 border-t border-border pt-5 text-sm leading-5 text-muted-foreground">
                <LockKeyhole className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                Nömrəniz yalnız seçdiyiniz ustaya görünür
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
