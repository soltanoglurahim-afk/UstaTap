import { Camera, Check, ChevronDown, ChevronLeft } from "lucide-react";
import { useState } from "react";

import { ActionButton } from "@/components/action-button";
import { AppDialog } from "@/components/app-dialog";
import { areaIcon } from "@/components/area-grid";
import { AreaSuggestion } from "@/components/area-suggestion";
import { AddImages, FileTiles } from "@/components/images";
import { MobileActionBar } from "@/components/mobile-layout";
import type { RequestFormState } from "@/hooks/use-request-form";
import { MAX_REQUEST_IMAGES, validateRequest, type RequestErrors } from "@/lib/request-rules";
import { TIMINGS, type NamedItem } from "@/lib/usta-data";
import { cn } from "@/lib/utils";

export function MobileRequestForm({ state }: { state: RequestFormState }) {
  const { form, errors, setErrors, update, submit, busy, areas, districts, fromDraft } = state;
  // A saved request only needs a last look.
  const [step, setStep] = useState(fromDraft ? 4 : 1);
  const areaName = areas.find((area) => area.id === form.areaId)?.name;
  const districtName = districts.find((district) => district.id === form.districtId)?.name;

  const next = () => {
    const { area, district, phone, description } = validateRequest(form);
    const problems: RequestErrors =
      step === 1
        ? { ...(area && { area }) }
        : step === 2
          ? { ...(district && { district }), ...(phone && { phone }) }
          : { ...(description && { description }) };
    setErrors(problems);
    if (Object.keys(problems).length === 0) setStep((current) => Math.min(4, current + 1));
  };
  return (
    <main className="page-enter px-4 pb-32 pt-5">
      <div className="flex gap-1.5" aria-label={`Addım ${step} / 4`}>
        {[1, 2, 3, 4].map((item) => (
          <span
            key={item}
            className={cn(
              "h-1 flex-1 rounded-full",
              item <= step ? "bg-primary" : "bg-disabled-bg",
            )}
          />
        ))}
      </div>
      <p className="mt-3 text-sm font-medium text-muted-foreground">{step} / 4 addım</p>
      {step > 1 ? (
        <button
          type="button"
          onClick={() => setStep((current) => current - 1)}
          className="mt-2 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-primary-hover"
        >
          <ChevronLeft className="size-4" aria-hidden="true" /> Əvvəlki addım
        </button>
      ) : null}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (step < 4) next();
          else void submit();
        }}
        noValidate
        className="mt-3"
      >
        {step === 1 ? (
          <fieldset>
            <legend className="font-heading text-2xl font-semibold">
              Hansı sahədə kömək lazımdır?
            </legend>
            <div className="mt-5 grid grid-cols-2 gap-3">
              {areas.map((area) => {
                const Icon = areaIcon(area.name);
                const isChosen = form.areaId === area.id;
                return (
                  <button
                    key={area.id}
                    type="button"
                    aria-pressed={isChosen}
                    onClick={() => update({ areaId: area.id })}
                    className={cn(
                      "relative flex min-h-32 flex-col items-start justify-between rounded-2xl border-2 p-4 text-left",
                      isChosen ? "border-primary bg-primary-tint" : "border-border bg-surface",
                    )}
                  >
                    <Icon className="size-6 text-primary" aria-hidden="true" />
                    <span className="font-heading text-base font-semibold">{area.name}</span>
                    {isChosen ? (
                      <Check
                        className="absolute right-3 top-3 size-5 text-primary"
                        aria-hidden="true"
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>
            {errors.area ? (
              <p className="mt-3 text-sm font-medium text-error" role="alert">
                {errors.area}
              </p>
            ) : null}
          </fieldset>
        ) : null}

        {step === 2 ? (
          <div>
            <h2 className="font-heading text-2xl font-semibold">Harada və nə vaxt?</h2>
            <div className="mt-5 space-y-5">
              <MobileSelect
                label="Rayon"
                value={districtName ?? ""}
                options={districts}
                onChange={(districtId) => update({ districtId })}
                error={errors.district}
              />
              <fieldset>
                <legend className="text-sm font-medium">Nə vaxt lazımdır?</legend>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {TIMINGS.map((timing) => (
                    <button
                      key={timing}
                      type="button"
                      aria-pressed={form.timing === timing}
                      onClick={() => update({ timing })}
                      className={cn(
                        "min-h-11 rounded-lg border px-1 text-[13px] font-semibold",
                        form.timing === timing
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-surface",
                      )}
                    >
                      {timing}
                    </button>
                  ))}
                </div>
              </fieldset>
              <label className="block text-sm font-medium" htmlFor="mobile-request-phone">
                Telefon nömrəsi
              </label>
              <input
                id="mobile-request-phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                className="field-control"
                placeholder="+994 50 123 45 67"
                value={form.phone}
                onChange={(event) => update({ phone: event.target.value })}
                aria-invalid={Boolean(errors.phone)}
              />
              {errors.phone ? (
                <p className="text-sm font-medium text-error" role="alert">
                  {errors.phone}
                </p>
              ) : null}
            </div>
          </div>
        ) : null}

        {step === 3 ? (
          <div>
            <h2 className="font-heading text-2xl font-semibold">Problemi təsvir edin</h2>
            <label htmlFor="mobile-description" className="mt-5 block text-sm font-medium">
              Təsvir
            </label>
            <textarea
              id="mobile-description"
              className="field-control mt-2"
              maxLength={500}
              value={form.description}
              onChange={(event) => update({ description: event.target.value })}
              placeholder="Nə baş verdiyini qısa yazın"
              aria-invalid={Boolean(errors.description)}
            />
            <p className="mt-1 text-right text-sm text-muted-foreground">
              {form.description.length}/500
            </p>
            {errors.description ? (
              <p className="mt-2 text-sm font-medium text-error" role="alert">
                {errors.description}
              </p>
            ) : null}
            <AreaSuggestion
              description={form.description}
              areaId={form.areaId}
              onAccept={(areaId) => update({ areaId })}
            />
            <fieldset className="mt-5">
              <legend className="text-sm font-medium">Şəkillər (5-ə qədər)</legend>
              <div className="mt-3 grid grid-cols-3 gap-3">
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
                  <Camera className="size-6" aria-hidden="true" /> Şəkil əlavə et
                </AddImages>
              </div>
            </fieldset>
          </div>
        ) : null}

        {step === 4 ? (
          <div>
            <h2 className="font-heading text-2xl font-semibold">Yoxlayın və göndərin</h2>
            <dl className="mt-5 space-y-4 rounded-2xl border border-border bg-surface p-5 shadow-card">
              <div>
                <dt className="text-sm text-muted-foreground">Sahə</dt>
                <dd className="mt-1 font-semibold">{areaName}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Rayon və vaxt</dt>
                <dd className="mt-1 font-semibold">
                  {districtName} · {form.timing}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Təsvir</dt>
                <dd className="mt-1 leading-6">{form.description}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Telefon</dt>
                <dd className="mt-1 font-semibold">{form.phone}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Şəkillər</dt>
                <dd className="mt-1 font-semibold">{form.images.length} şəkil</dd>
              </div>
            </dl>
            {Object.keys(errors).length ? (
              <p
                className="mt-4 rounded-xl bg-error-tint p-3 text-sm font-medium text-error"
                role="alert"
              >
                Məlumatları yoxlayın: {Object.values(errors).join(", ")}
              </p>
            ) : null}
          </div>
        ) : null}
        <MobileActionBar>
          <ActionButton type="submit" fullWidth disabled={busy}>
            {step < 4 ? "Davam et" : busy ? "Göndərilir..." : "Müraciəti göndər"}
          </ActionButton>
        </MobileActionBar>
      </form>
    </main>
  );
}

function MobileSelect({
  label,
  value,
  options,
  onChange,
  error,
}: {
  label: string;
  value: string;
  options: NamedItem[];
  onChange: (id: number) => void;
  error?: string | undefined;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const filtered = options.filter((option) =>
    option.name.toLocaleLowerCase("az").includes(query.trim().toLocaleLowerCase("az")),
  );
  return (
    <div>
      <span className="text-sm font-medium">{label}</span>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="field-control mt-2 flex items-center justify-between text-left"
        aria-invalid={Boolean(error)}
      >
        <span className={value ? "text-foreground" : "text-muted-foreground"}>
          {value || `${label} seçin`}
        </span>
        <ChevronDown className="size-5 text-muted-foreground" aria-hidden="true" />
      </button>
      {error ? (
        <p className="mt-2 text-sm font-medium text-error" role="alert">
          {error}
        </p>
      ) : null}
      <AppDialog
        open={open}
        onOpenChange={setOpen}
        title={label}
        description={`${label} axtarın və seçin.`}
        footer={
          <ActionButton variant="secondary" fullWidth onClick={() => setOpen(false)}>
            Bağla
          </ActionButton>
        }
      >
        <label htmlFor="mobile-select-search" className="sr-only">
          {label} axtar
        </label>
        <input
          id="mobile-select-search"
          type="search"
          className="field-control mt-5"
          placeholder="Axtar..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <div className="mt-3 max-h-72 space-y-1 overflow-y-auto">
          {filtered.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => {
                onChange(option.id);
                setOpen(false);
                setQuery("");
              }}
              className={cn(
                "flex min-h-11 w-full items-center justify-between rounded-lg px-3 text-left text-base",
                option.name === value
                  ? "bg-primary-tint font-semibold text-primary-hover"
                  : "bg-surface",
              )}
            >
              {option.name}
              {option.name === value ? <Check className="size-4" aria-hidden="true" /> : null}
            </button>
          ))}
        </div>
      </AppDialog>
    </div>
  );
}
