import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, LogOut, Search } from "lucide-react";
import type { ReactNode } from "react";

import { useAuth } from "@/components/auth-context";
import { BrandLogo } from "@/components/brand-logo";
import { adminStatsQuery } from "@/lib/queries";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { to: "/admin", label: "Gözləyən ustalar", exact: true },
  { to: "/admin/muracietler", label: "Müraciətlər", exact: false },
  { to: "/admin/sikayetler", label: "Şikayətlər", exact: false },
  { to: "/admin/saheler", label: "Sahələr", exact: false },
  { to: "/admin/rayonlar", label: "Rayonlar", exact: false },
  { to: "/admin/adminler", label: "Adminlər", exact: false },
] as const;

interface AdminDashboardProps {
  title: string;
  searchValue: string;
  onSearchChange: (value: string) => void;
  children: ReactNode;
}

export function AdminDashboard({
  title,
  searchValue,
  onSearchChange,
  children,
}: AdminDashboardProps) {
  const { user, admin, signOut } = useAuth();
  const navigate = useNavigate();
  const { data: stats } = useQuery(adminStatsQuery);
  const pendingCount = stats?.pendingMasters ?? 0;

  return (
    <main className="page-enter page-container grid gap-6 py-6 lg:grid-cols-[240px_minmax(0,1fr)] lg:py-8">
      <aside className="hidden min-w-0 rounded-2xl border border-border bg-surface p-3 shadow-card md:block lg:sticky lg:top-6 lg:self-start lg:p-4">
        <div className="hidden items-center justify-between gap-2 px-2 pb-4 lg:flex">
          <BrandLogo className="shrink-0" />
          <span className="rounded-full bg-background px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            admin
          </span>
        </div>
        <nav
          className="flex max-w-full gap-1 overflow-x-auto lg:flex-col lg:overflow-visible"
          aria-label="Admin bölmələri"
        >
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.exact }}
              className="inline-flex min-h-11 shrink-0 items-center justify-between gap-3 whitespace-nowrap rounded-lg px-3 text-sm font-medium text-muted-foreground hover:bg-primary-tint hover:text-primary-hover lg:w-full"
              activeProps={{ className: "bg-primary-tint text-primary-hover" }}
            >
              <span>{item.label}</span>
              {item.to === "/admin" && pendingCount > 0 ? (
                <span className="rounded-full bg-accent-tint px-2 py-0.5 text-xs font-semibold text-accent-ink">
                  {pendingCount}
                </span>
              ) : null}
              {item.to === "/admin/sikayetler" && stats?.complaints ? (
                <span
                  className="size-2 rounded-full bg-accent"
                  aria-label={`${stats.complaints} yeni şikayət`}
                />
              ) : null}
            </Link>
          ))}
        </nav>
        <div className="mt-4 border-t border-border px-2 pt-4">
          <p className="truncate text-sm font-semibold">{admin?.email}</p>
          {user ? (
            <Link
              to={user.role === "usta" ? "/usta" : "/"}
              className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary-hover"
            >
              <ArrowLeft className="size-4" aria-hidden="true" /> Sayta qayıt
            </Link>
          ) : null}
          <button
            type="button"
            onClick={() => {
              void navigate({ to: "/admin/giris" }).then(signOut);
            }}
            className="flex min-h-11 items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary-hover"
          >
            <LogOut className="size-4" aria-hidden="true" /> Çıxış
          </button>
        </div>
      </aside>

      <div className="min-w-0">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <h1 className="font-heading text-[28px] font-semibold leading-tight">{title}</h1>
          <label className="relative block w-full sm:max-w-64">
            <span className="sr-only">Axtar</span>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="search"
              className="field-control h-[38px] pl-9 text-sm"
              placeholder="Axtar..."
              value={searchValue}
              onChange={(event) => onSearchChange(event.target.value)}
            />
          </label>
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            { label: "Gözləyən ustalar", value: stats?.pendingMasters },
            { label: "Açıq müraciətlər", value: stats?.open },
            {
              label: "Cavabsız müraciətlər",
              value: stats?.unanswered,
              attention: Boolean(stats?.unanswered),
            },
            { label: "Aktiv ustalar", value: stats?.activeMasters },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className={cn(
                "relative rounded-2xl border border-border bg-surface p-4 shadow-card",
                kpi.attention && "pl-5",
              )}
            >
              {kpi.attention ? (
                <span
                  className="absolute left-2 top-5 size-2 rounded-full bg-accent"
                  aria-hidden="true"
                />
              ) : null}
              <dt className="text-xs leading-4 text-muted-foreground sm:text-sm">{kpi.label}</dt>
              <dd
                className={cn(
                  "mt-1 font-heading text-[28px] font-semibold",
                  kpi.attention && "text-accent-ink",
                )}
              >
                {kpi.value ?? "—"}
              </dd>
            </div>
          ))}
        </dl>
        <div className="mt-6">{children}</div>
      </div>
    </main>
  );
}
