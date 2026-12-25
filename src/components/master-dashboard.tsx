import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { BadgeCheck, Star } from "lucide-react";
import type { ReactNode } from "react";

import { useAuth } from "@/components/auth-context";
import { PageHero } from "@/components/page-hero";
import { masterQuery, myResponsesQuery, newRequestsQuery } from "@/lib/queries";
import { formatRating, type MasterResponseStatus } from "@/lib/usta-data";
import { cn } from "@/lib/utils";

const TAB_CLASS =
  "inline-flex min-h-11 flex-1 items-center justify-center rounded-full px-1 text-center text-xs font-semibold leading-4 text-muted-foreground transition-colors sm:flex-none sm:whitespace-nowrap sm:px-4 sm:text-sm";
const ACTIVE_TAB_CLASS = "bg-primary text-primary-foreground";

export function MasterDashboard({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const id = user?.id ?? "";
  const { data: page } = useQuery(masterQuery(id));
  const newCount = useQuery(newRequestsQuery(id)).data?.length ?? 0;
  const answerCount = useQuery(myResponsesQuery(id)).data?.length ?? 0;
  const master = page?.master;
  const status = master?.status ?? user?.masterStatus;
  const rating = master?.rating ?? null;
  const isIncomplete = master !== undefined && master.areas.length === 0;

  return (
    <main className="page-enter pb-12">
      <PageHero
        title={`Salam, ${user?.name ?? "Usta"}`}
        description={`${master?.areas.map((area) => area.name).join(", ") || "Peşə profili"} · ${master?.districts.map((district) => district.name).join(", ") || user?.district || "Bakı"}`}
        badge={
          <span
            className={cn(
              "hidden items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold sm:inline-flex",
              status === "approved"
                ? "bg-success-tint text-success-ink"
                : "bg-accent-tint text-accent-ink",
            )}
          >
            <BadgeCheck className="size-4" aria-hidden="true" />{" "}
            {status === "approved"
              ? "Təsdiqlənib"
              : status === "rejected"
                ? "Rədd edilib"
                : "Təsdiq gözləyir"}
          </span>
        }
      />
      <div className="page-container relative -mt-12">
        {status === "pending" || status === "rejected" ? (
          <p
            className="mb-5 rounded-xl border border-urgent-border bg-accent-tint p-4 text-sm font-medium leading-6 text-accent-ink"
            role="status"
          >
            {status === "rejected" ? (
              <>
                Profiliniz rədd edilib
                {page?.rejection?.reason ? `: ${page.rejection.reason}` : ""}.{" "}
                {page?.rejection?.note ? `${page.rejection.note} ` : ""}
                Profilinizi düzəldib saxlasanız, yenidən yoxlanılacaq.
              </>
            ) : isIncomplete ? (
              <>
                Admin təsdiqi üçün sahələrinizi və rayonlarınızı seçin.{" "}
                <Link to="/usta/profil" className="font-semibold underline underline-offset-4">
                  Profili doldurun
                </Link>
              </>
            ) : (
              "Profiliniz admin tərəfindən yoxlanılır. Təsdiqdən sonra müraciətləri görəcəksiniz."
            )}
          </p>
        ) : null}
        <dl className="grid grid-cols-3 gap-2 sm:gap-4">
          {[
            { label: "Yeni müraciətlər", value: String(newCount) },
            { label: "Cavablarım", value: String(answerCount) },
            {
              label: "Orta reytinq",
              value: rating === null ? "—" : formatRating(rating),
              star: rating !== null,
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-border bg-surface p-3 shadow-card sm:p-5"
            >
              <dt className="text-xs leading-4 text-muted-foreground sm:text-sm">{stat.label}</dt>
              <dd className="mt-1 flex items-center gap-1.5 font-heading text-2xl font-semibold sm:text-[28px]">
                {stat.star ? (
                  <Star className="size-5 fill-accent text-accent" aria-hidden="true" />
                ) : null}
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>

        <nav
          className="mt-6 flex rounded-full border border-border bg-surface p-1"
          aria-label="Usta kabineti bölmələri"
        >
          <Link
            to="/usta"
            activeOptions={{ exact: true }}
            className={TAB_CLASS}
            activeProps={{ className: ACTIVE_TAB_CLASS }}
          >
            Yeni müraciətlər ({newCount})
          </Link>
          <Link
            to="/usta/cavablarim"
            className={TAB_CLASS}
            activeProps={{ className: ACTIVE_TAB_CLASS }}
          >
            Cavablarım
          </Link>
          <Link
            to="/usta/profil"
            className={TAB_CLASS}
            activeProps={{ className: ACTIVE_TAB_CLASS }}
          >
            Profilim
          </Link>
        </nav>
        <div className="mt-6">{children}</div>
      </div>
    </main>
  );
}

export function ResponseStatusBadge({ status }: { status: MasterResponseStatus }) {
  const content = {
    pending: {
      label: "Gözləmədə",
      className: "bg-primary-tint text-primary-hover border-primary-tint",
    },
    selected: {
      label: "Seçildiniz",
      className: "bg-success-tint text-success-ink border-success-border",
    },
    other: {
      label: "Başqa usta seçildi",
      className: "bg-disabled-bg text-disabled-text border-disabled-bg",
    },
    closed: {
      label: "Bağlandı",
      className: "bg-disabled-bg text-disabled-text border-disabled-bg",
    },
  }[status];
  return (
    <span
      className={cn(
        "inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold",
        content.className,
      )}
    >
      {content.label}
    </span>
  );
}
