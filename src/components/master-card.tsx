import { Link } from "@tanstack/react-router";
import { Check, CheckCircle2, Star } from "lucide-react";

import { ActionButton } from "@/components/action-button";
import { ContactActions } from "@/components/contact-actions";
import { getInitials } from "@/lib/auth-data";
import { formatRating, type Offer } from "@/lib/usta-data";
import { cn } from "@/lib/utils";

interface MasterCardProps {
  offer: Offer;
  selected?: boolean;
  onSelect?: (offer: Offer) => void;
}

export function MasterCard({ offer, selected = false, onSelect }: MasterCardProps) {
  const { master } = offer;
  const profileLink = {
    to: "/usta/$id",
    params: { id: master.id },
    search: { muraciet: offer.requestId },
  } as const;
  return (
    <article
      className={cn(
        "interactive-card flex h-full flex-col rounded-2xl border border-border bg-surface p-5 shadow-card",
        selected && "selected-ring border-success ring-3 ring-success-tint",
      )}
      aria-label={`${master.name} cavabı`}
    >
      {selected ? (
        <div className="mb-4 flex items-center gap-2 rounded-xl bg-success-tint px-3 py-2 text-sm font-medium text-success-ink">
          <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
          Usta seçildi — nömrəniz ona göstərildi
        </div>
      ) : null}

      <Link
        {...profileLink}
        className="block rounded-lg focus-visible:outline-[3px] focus-visible:outline-accent focus-visible:outline-offset-2"
        aria-label={`${master.name} profilinə bax`}
      >
        <div className="flex items-center gap-3">
          <div
            className={cn(
              "grid size-12 shrink-0 place-items-center rounded-full bg-primary-tint font-heading text-lg font-bold text-primary-hover",
              selected && "ring-3 ring-success",
            )}
            aria-hidden="true"
          >
            {getInitials(master.name)}
          </div>
          <div className="min-w-0">
            <h3 className="font-heading text-lg font-semibold leading-6 text-foreground">
              {master.name}
            </h3>
            {master.rating === null ? (
              <p className="mt-0.5 text-sm text-muted-foreground">Hələ rəy yoxdur</p>
            ) : (
              <p className="mt-0.5 flex items-center gap-1 text-sm text-muted-foreground">
                <Star className="size-4 fill-accent text-accent" aria-hidden="true" />
                <span>
                  <span className="sr-only">Reytinq: </span>
                  {formatRating(master.rating)} · {master.reviewCount} rəy
                </span>
              </p>
            )}
          </div>
        </div>

        <div className="my-4 flex flex-wrap gap-1.5">
          {master.areas.map((area) => (
            <span
              key={area.id}
              className="rounded-full border border-border bg-background px-2.5 py-1 text-[13px] font-medium text-foreground"
            >
              {area.name}
            </span>
          ))}
          {master.urgent ? (
            <span className="rounded-full border border-urgent-border bg-accent-tint px-2.5 py-1 text-[13px] font-medium text-accent-ink">
              Təcili gələ bilər
            </span>
          ) : null}
          <span className="inline-flex items-center gap-1 rounded-full border border-success-border bg-success-tint px-2.5 py-1 text-[13px] font-medium text-success-ink">
            <Check className="size-3.5" aria-hidden="true" /> Admin tərəfindən təsdiqlənib
          </span>
          {master.reviewCount === 0 ? (
            <span className="rounded-full border border-border bg-background px-2.5 py-1 text-[13px] font-medium text-muted-foreground">
              Yeni usta
            </span>
          ) : null}
        </div>

        <dl className="grid grid-cols-2 gap-3 border-y border-border py-3.5">
          <div>
            <dt className="text-[13px] text-muted-foreground">Qiymət aralığı</dt>
            <dd className="mt-1 font-semibold text-foreground">{offer.price}</dd>
          </div>
          <div>
            <dt className="text-[13px] text-muted-foreground">Gələ biləcəyi vaxt</dt>
            <dd className="mt-1 font-semibold text-foreground">{offer.arrival}</dd>
          </div>
        </dl>

        {offer.message ? (
          <blockquote className="my-4 flex-1 break-words text-[15px] italic leading-6 text-muted-foreground">
            “{offer.message}”
          </blockquote>
        ) : (
          <div className="my-2 flex-1" />
        )}
      </Link>

      {selected ? (
        <ContactActions requestId={offer.requestId} />
      ) : (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <ActionButton variant="secondary" asChild className="hidden px-2 sm:inline-flex">
            <Link {...profileLink}>Profilə bax</Link>
          </ActionButton>
          <ActionButton fullWidth className="px-2" onClick={() => onSelect?.(offer)}>
            Bu ustanı seç
          </ActionButton>
        </div>
      )}
    </article>
  );
}
