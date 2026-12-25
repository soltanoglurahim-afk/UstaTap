import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { useQuery } from "@tanstack/react-query";
import { Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { Bell, ChevronDown, LogOut, ShieldCheck, UserRound } from "lucide-react";

import { ActionButton } from "@/components/action-button";
import { useAuth } from "@/components/auth-context";
import { BrandLogo } from "@/components/brand-logo";
import { MobileLayout } from "@/components/mobile-layout";
import { NotificationBell } from "@/components/notification-center";
import { ToastView } from "@/components/toast-context";
import { useIsMobile } from "@/hooks/use-mobile";
import { getInitials } from "@/lib/auth-data";
import { newRequestsQuery } from "@/lib/queries";

const NAV_CLASS =
  "inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-primary-tint hover:text-primary-hover";
const ACTIVE_NAV_CLASS = "bg-primary-tint text-primary-hover";

export function AppShell() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const { role } = useAuth();
  const isMobile = useIsMobile();

  if (pathname === "/admin/giris") {
    return (
      <>
        <Outlet />
        <ToastView />
      </>
    );
  }

  if (pathname.startsWith("/admin")) {
    return isMobile ? (
      <MobileLayout />
    ) : (
      <div className="min-h-screen">
        <Outlet />
        <ToastView />
      </div>
    );
  }

  if (role === "admin") {
    return isMobile ? (
      <MobileLayout />
    ) : (
      <div className="min-h-screen">
        <header className="border-b border-border bg-surface">
          <div className="page-container flex h-16 items-center justify-between">
            <BrandLogo />
            <ActionButton variant="secondary" asChild>
              <Link to="/admin">Admin panelinə qayıt</Link>
            </ActionButton>
          </div>
        </header>
        <Outlet />
        <ToastView />
      </div>
    );
  }

  if (isMobile) return <MobileLayout />;

  return (
    <div className="flex min-h-screen flex-col">
      <DesktopHeader />
      <div className="flex-1">
        <Outlet />
      </div>
      <DesktopFooter />
      <ToastView />
    </div>
  );
}

function DesktopHeader() {
  const { role, user } = useAuth();
  const newRequests = useQuery({ ...newRequestsQuery(user?.id ?? ""), enabled: role === "usta" });
  const newCount = newRequests.data?.length ?? 0;

  return (
    <header className="sticky top-0 z-40 hidden border-b border-border bg-surface md:block">
      <div className="page-container flex h-16 items-center justify-between gap-3">
        <Link
          to={role === "usta" ? "/usta" : "/"}
          aria-label="Usta Tap — ana səhifə"
          className="shrink-0 rounded-lg focus-visible:outline-[3px] focus-visible:outline-accent focus-visible:outline-offset-2"
        >
          <BrandLogo />
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Əsas naviqasiya">
          {role === "guest" ? (
            <>
              <Link to="/" hash="how-it-works" className={NAV_CLASS}>
                Necə işləyir
              </Link>
              <Link to="/qeydiyyat" search={{ rol: "usta" }} className={NAV_CLASS}>
                Ustalar üçün
              </Link>
            </>
          ) : null}
          {role === "sakin" ? (
            <>
              <Link
                to="/muraciet-yarat"
                search={{}}
                className={NAV_CLASS}
                activeProps={{ className: ACTIVE_NAV_CLASS }}
              >
                Müraciət yarat
              </Link>
              <Link
                to="/muracietlerim"
                className={NAV_CLASS}
                activeProps={{ className: ACTIVE_NAV_CLASS }}
              >
                Müraciətlərim
              </Link>
            </>
          ) : null}
          {role === "usta" ? (
            <>
              <Link
                to="/usta"
                activeOptions={{ exact: true }}
                className={NAV_CLASS}
                activeProps={{ className: ACTIVE_NAV_CLASS }}
              >
                Yeni müraciətlər
                {newCount > 0 ? (
                  <span className="grid min-w-5 place-items-center rounded-full bg-accent px-1.5 text-xs font-bold leading-5 text-foreground">
                    {newCount}
                  </span>
                ) : null}
              </Link>
              <Link
                to="/usta/cavablarim"
                className={NAV_CLASS}
                activeProps={{ className: ACTIVE_NAV_CLASS }}
              >
                Cavablarım
              </Link>
              <Link
                to="/usta/profil"
                className={NAV_CLASS}
                activeProps={{ className: ACTIVE_NAV_CLASS }}
              >
                Profilim
              </Link>
            </>
          ) : null}
        </nav>

        <div className="flex items-center gap-2">
          {role === "guest" ? (
            <>
              <ActionButton variant="ghost" asChild>
                <Link to="/giris" search={{}}>
                  Daxil ol
                </Link>
              </ActionButton>
              <ActionButton asChild>
                <Link to="/qeydiyyat" search={{}}>
                  Qeydiyyat
                </Link>
              </ActionButton>
            </>
          ) : (
            <>
              <NotificationBell />
              <AccountMenu />
            </>
          )}
        </div>
      </div>
    </header>
  );
}

function AccountMenu() {
  const { user, admin, signOut } = useAuth();
  const navigate = useNavigate();
  if (!user) return null;

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          className="flex min-h-11 items-center gap-2 rounded-full border border-border bg-surface py-1 pl-1 pr-3 text-left"
          aria-label={`${user.name} hesab menyusu`}
        >
          <span
            className="grid size-9 place-items-center rounded-full bg-primary-tint text-sm font-bold text-primary-hover"
            aria-hidden="true"
          >
            {getInitials(user.name)}
          </span>
          <span className="hidden max-w-36 truncate text-sm font-semibold sm:block">
            {user.name.split(" ")[0]}
          </span>
          {user.role === "usta" ? (
            <span className="hidden rounded-full bg-primary-tint px-2 py-0.5 text-xs font-semibold text-primary-hover lg:inline">
              Usta
            </span>
          ) : null}
          <ChevronDown className="size-4 text-muted-foreground" aria-hidden="true" />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          className="z-50 min-w-52 rounded-xl border border-border bg-surface p-2 shadow-card-hover"
        >
          <div className="border-b border-border px-3 py-2">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {user.role === "usta" ? "Usta hesabı" : "Sakin hesabı"}
            </p>
          </div>
          {user.role === "sakin" ? (
            <DropdownMenu.Item asChild>
              <Link
                to="/profil"
                className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-3 text-sm outline-hidden focus:bg-primary-tint"
              >
                <UserRound className="size-4" aria-hidden="true" /> Profilim
              </Link>
            </DropdownMenu.Item>
          ) : null}
          {admin ? (
            <DropdownMenu.Item asChild>
              <Link
                to="/admin"
                className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-3 text-sm outline-hidden focus:bg-primary-tint"
              >
                <ShieldCheck className="size-4" aria-hidden="true" /> Admin paneli
              </Link>
            </DropdownMenu.Item>
          ) : null}
          <DropdownMenu.Item
            onSelect={() => {
              void navigate({ to: "/" }).then(signOut);
            }}
            className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-3 text-sm outline-hidden focus:bg-primary-tint"
          >
            <LogOut className="size-4" aria-hidden="true" /> Çıxış
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

function DesktopFooter() {
  const { role } = useAuth();
  if (role === "usta") return null;
  return (
    <>
      <footer className="mt-8 bg-foreground py-8 text-primary-foreground">
        <div className="page-container grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <BrandLogo inverse />
            <p className="mt-3 max-w-sm text-sm leading-6 text-primary-foreground/75">
              Təmir üçün doğru usta — tanış axtarmadan.
            </p>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium">
            {role === "guest" ? (
              <>
                <Link
                  className="inline-flex min-h-11 items-center hover:underline"
                  to="/muraciet-yarat"
                  search={{}}
                >
                  Usta tap
                </Link>
                <Link
                  className="inline-flex min-h-11 items-center hover:underline"
                  to="/qeydiyyat"
                  search={{ rol: "usta" }}
                >
                  Ustalar üçün
                </Link>
                <Link
                  className="inline-flex min-h-11 items-center gap-2 hover:underline"
                  to="/giris"
                  search={{}}
                >
                  <Bell className="size-4" aria-hidden="true" /> Daxil ol
                </Link>
              </>
            ) : (
              <>
                <Link
                  className="inline-flex min-h-11 items-center hover:underline"
                  to="/muraciet-yarat"
                  search={{}}
                >
                  Müraciət yarat
                </Link>
                <Link
                  className="inline-flex min-h-11 items-center hover:underline"
                  to="/muracietlerim"
                >
                  Müraciətlərim
                </Link>
                <Link className="inline-flex min-h-11 items-center hover:underline" to="/profil">
                  Profilim
                </Link>
              </>
            )}
          </div>
        </div>
        <div className="page-container mt-6 border-t border-primary-foreground/20 pt-5">
          <p className="text-sm text-primary-foreground/65">© 2026 Usta Tap</p>
        </div>
      </footer>
    </>
  );
}
