import { useQuery } from "@tanstack/react-query";
import { Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Bell,
  BriefcaseBusiness,
  ChevronLeft,
  ClipboardList,
  Home,
  LogOut,
  Menu,
  MessageSquareText,
  Plus,
  UserRound,
  UsersRound,
  Wrench,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { ActionButton } from "@/components/action-button";
import { AppDialog } from "@/components/app-dialog";
import { useAuth } from "@/components/auth-context";
import { BrandLogo } from "@/components/brand-logo";
import { ToastView } from "@/components/toast-context";
import { INSTALL_DISMISSED_KEY } from "@/lib/auth-data";
import { adminStatsQuery, newRequestsQuery } from "@/lib/queries";
import { cn } from "@/lib/utils";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const TITLES: Record<string, string> = {
  "/": "Usta Tap",
  "/muraciet-yarat": "Yeni müraciət",
  "/muracietlerim": "Müraciətlərim",
  "/profil": "Profilim",
  "/bildirisler": "Bildirişlər",
  "/giris": "Daxil olun",
  "/qeydiyyat": "Qeydiyyat",
  "/sifre-berpa": "Şifrə bərpası",
  "/usta": "Yeni müraciətlər",
  "/usta/cavablarim": "Cavablarım",
  "/usta/profil": "Profilim",
  "/admin": "Gözləyən ustalar",
  "/admin/muracietler": "Müraciətlər",
  "/admin/sikayetler": "Şikayətlər",
  "/admin/saheler": "Sahələr",
  "/admin/rayonlar": "Rayonlar",
  "/admin/adminler": "Adminlər",
};

const MAIN_PATHS = new Set([
  "/",
  "/muracietlerim",
  "/profil",
  "/bildirisler",
  "/usta",
  "/usta/cavablarim",
  "/usta/profil",
  "/admin",
  "/admin/muracietler",
  "/admin/sikayetler",
]);
const FULL_FLOW_PATHS = [
  "/muraciet-yarat",
  "/giris",
  "/qeydiyyat",
  "/sifre-berpa",
  "/secildi/",
  "/rey/",
];

export function MobileLayout() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const { role } = useAuth();
  const [moreOpen, setMoreOpen] = useState(false);
  const [embeddedFullFlow, setEmbeddedFullFlow] = useState(false);

  useEffect(() => {
    const handler = (event: Event) => {
      setEmbeddedFullFlow(Boolean((event as CustomEvent<boolean>).detail));
    };
    window.addEventListener("usta-answer-flow", handler);
    return () => window.removeEventListener("usta-answer-flow", handler);
  }, []);

  const fullFlow =
    embeddedFullFlow ||
    FULL_FLOW_PATHS.some((path) => pathname.startsWith(path)) ||
    (pathname.startsWith("/usta/") && !["/usta/cavablarim", "/usta/profil"].includes(pathname));
  const title =
    TITLES[pathname] ??
    (pathname.startsWith("/rey/")
      ? "Rəy yaz"
      : pathname.startsWith("/secildi/")
        ? "Usta seçildi"
        : pathname.startsWith("/usta/")
          ? "Usta profili"
          : "Usta Tap");
  const isMain = MAIN_PATHS.has(pathname);

  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const update = () => {
      const active = document.activeElement;
      const isEditing =
        active instanceof HTMLTextAreaElement ||
        (active instanceof HTMLInputElement &&
          !["file", "button", "checkbox", "radio", "submit"].includes(active.type));
      const offset = isEditing
        ? Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop)
        : 0;
      document.documentElement.style.setProperty("--keyboard-offset", `${offset}px`);
    };
    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);
    document.addEventListener("focusin", update);
    document.addEventListener("focusout", update);
    update();
    return () => {
      viewport.removeEventListener("resize", update);
      viewport.removeEventListener("scroll", update);
      document.removeEventListener("focusin", update);
      document.removeEventListener("focusout", update);
      document.documentElement.style.setProperty("--keyboard-offset", "0px");
    };
  }, []);

  return (
    <div className="min-h-screen overflow-x-clip bg-background">
      <SplashScreen />
      <header className="sticky top-0 z-40 border-b border-border bg-surface pt-[env(safe-area-inset-top)]">
        <div className="relative flex h-14 items-center justify-between px-3">
          <div className="relative z-10 w-20">
            {isMain ? (
              <Link
                to={role === "usta" ? "/usta" : role === "admin" ? "/admin" : "/"}
                aria-label="Usta Tap — ana səhifə"
                className="inline-flex min-h-11 items-center"
              >
                <BrandLogo className="[&>span:last-child]:hidden" />
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => window.history.back()}
                className="inline-flex min-h-11 items-center gap-1 rounded-lg px-1 text-primary-hover"
                aria-label="Geri"
              >
                <ChevronLeft className="size-6" aria-hidden="true" />
              </button>
            )}
          </div>
          <h1 className="pointer-events-none absolute left-1/2 max-w-[45vw] -translate-x-1/2 truncate font-heading text-[17px] font-semibold">
            {title}
          </h1>
          <div className="relative z-10 flex w-20 justify-end">
            {role !== "admin" ? (
              <Link
                to="/bildirisler"
                aria-label="Bildirişlər"
                className="grid size-11 place-items-center rounded-lg text-muted-foreground"
              >
                <Bell className="size-5" aria-hidden="true" />
              </Link>
            ) : null}
          </div>
        </div>
      </header>
      <div
        className={cn(
          "mobile-page",
          fullFlow ? "pb-0" : "pb-[calc(92px+env(safe-area-inset-bottom))]",
        )}
      >
        <Outlet />
      </div>
      {!fullFlow ? <MobileTabs pathname={pathname} onMore={() => setMoreOpen(true)} /> : null}
      <InstallPrompt fullFlow={fullFlow} />
      <AdminMoreSheet open={moreOpen} onOpenChange={setMoreOpen} />
      <ToastView />
    </div>
  );
}

function SplashScreen() {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(false), 600);
    return () => window.clearTimeout(timer);
  }, []);
  if (!visible) return null;
  return (
    <div
      className="fixed inset-0 z-[100] grid place-items-center bg-primary"
      aria-label="Usta Tap yüklənir"
    >
      <BrandLogo inverse className="scale-125" />
    </div>
  );
}

function MobileTabs({ pathname, onMore }: { pathname: string; onMore: () => void }) {
  const { role, user } = useAuth();
  const newRequests = useQuery({ ...newRequestsQuery(user?.id ?? ""), enabled: role === "usta" });
  const { data: stats } = useQuery({ ...adminStatsQuery, enabled: role === "admin" });

  if (role === "guest") {
    return (
      <nav className="mobile-tabbar grid grid-cols-3" aria-label="Mobil naviqasiya">
        <TabLink to="/" icon={Home} label="Ana səhifə" active={pathname === "/"} />
        <TabLink
          to="/muraciet-yarat"
          icon={Wrench}
          label="Usta tap"
          active={pathname === "/muraciet-yarat"}
          search={{}}
        />
        <TabLink
          to="/giris"
          icon={UserRound}
          label="Daxil ol"
          active={pathname === "/giris"}
          search={{}}
        />
      </nav>
    );
  }

  if (role === "sakin") {
    return (
      <nav className="mobile-tabbar grid grid-cols-5" aria-label="Mobil naviqasiya">
        <TabLink to="/" icon={Home} label="Ana səhifə" active={pathname === "/"} />
        <TabLink
          to="/muracietlerim"
          icon={ClipboardList}
          label="Müraciətlərim"
          active={pathname === "/muracietlerim"}
        />
        <div className="relative grid place-items-center">
          <Link
            to="/muraciet-yarat"
            search={{}}
            aria-label="Yeni müraciət"
            className="absolute -top-5 grid size-14 place-items-center rounded-full border-4 border-surface bg-primary text-primary-foreground shadow-card"
          >
            <Plus className="size-7" aria-hidden="true" />
          </Link>
        </div>
        <TabLink
          to="/bildirisler"
          icon={Bell}
          label="Bildirişlər"
          active={pathname === "/bildirisler"}
        />
        <TabLink to="/profil" icon={UserRound} label="Profil" active={pathname === "/profil"} />
      </nav>
    );
  }

  if (role === "usta") {
    return (
      <nav className="mobile-tabbar grid grid-cols-4" aria-label="Mobil naviqasiya">
        <TabLink
          to="/usta"
          icon={BriefcaseBusiness}
          label="Yeni"
          active={pathname === "/usta"}
          badge={newRequests.data?.length ?? 0}
        />
        <TabLink
          to="/usta/cavablarim"
          icon={MessageSquareText}
          label="Cavablarım"
          active={pathname === "/usta/cavablarim"}
        />
        <TabLink
          to="/bildirisler"
          icon={Bell}
          label="Bildirişlər"
          active={pathname === "/bildirisler"}
        />
        <TabLink
          to="/usta/profil"
          icon={UserRound}
          label="Profil"
          active={pathname === "/usta/profil"}
        />
      </nav>
    );
  }

  return (
    <nav className="mobile-tabbar grid grid-cols-4" aria-label="Mobil naviqasiya">
      <TabLink
        to="/admin"
        icon={UsersRound}
        label="Ustalar"
        active={pathname === "/admin"}
        badge={stats?.pendingMasters ?? 0}
      />
      <TabLink
        to="/admin/muracietler"
        icon={ClipboardList}
        label="Müraciətlər"
        active={pathname === "/admin/muracietler"}
        search={{ q: "", status: "all" }}
      />
      <TabLink
        to="/admin/sikayetler"
        icon={MessageSquareText}
        label="Şikayətlər"
        active={pathname === "/admin/sikayetler"}
        dot={Boolean(stats?.complaints)}
        search={{ q: "" }}
      />
      <button
        type="button"
        onClick={onMore}
        className="flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-medium text-muted-foreground"
        aria-label="Daha çox"
      >
        <Menu className="size-5" aria-hidden="true" /> Daha çox
      </button>
    </nav>
  );
}

function TabLink({
  to,
  icon: Icon,
  label,
  active,
  badge,
  dot,
  search,
}: {
  to: string;
  icon: typeof Home;
  label: string;
  active: boolean;
  badge?: number;
  dot?: boolean;
  search?: Record<string, string>;
}) {
  return (
    <Link
      to={to}
      search={search as never}
      className={cn(
        "relative flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-medium",
        active ? "text-primary" : "text-muted-foreground",
      )}
      aria-label={label}
    >
      <span className="relative">
        <Icon className="size-5" aria-hidden="true" />
        {badge !== undefined && badge > 0 ? (
          <span className="absolute -right-3 -top-2 grid min-w-5 place-items-center rounded-full bg-accent px-1 text-[11px] font-bold leading-5 text-foreground">
            {badge}
          </span>
        ) : null}
        {dot ? (
          <span
            className="absolute -right-2 -top-1 size-2 rounded-full bg-accent"
            aria-label="Yeni şikayət"
          />
        ) : null}
      </span>
      <span className="max-w-full truncate px-0.5">{label}</span>
    </Link>
  );
}

function AdminMoreSheet({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const go = (to: string) => {
    onOpenChange(false);
    void navigate({ href: to });
  };
  return (
    <AppDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Daha çox"
      description="Admin panelinin digər bölmələrinə keçin."
      footer={
        <ActionButton variant="secondary" fullWidth onClick={() => onOpenChange(false)}>
          Bağla
        </ActionButton>
      }
    >
      <div className="mt-5 grid gap-2">
        <ActionButton variant="secondary" fullWidth onClick={() => go("/admin/saheler")}>
          Sahələr
        </ActionButton>
        <ActionButton variant="secondary" fullWidth onClick={() => go("/admin/rayonlar")}>
          Rayonlar
        </ActionButton>
        <ActionButton variant="secondary" fullWidth onClick={() => go("/admin/adminler")}>
          Adminlər
        </ActionButton>
        {user ? (
          <ActionButton
            variant="secondary"
            fullWidth
            onClick={() => go(user.role === "usta" ? "/usta" : "/")}
          >
            Sayta qayıt
          </ActionButton>
        ) : null}
        <ActionButton
          variant="ghost"
          fullWidth
          onClick={() => {
            onOpenChange(false);
            void navigate({ to: "/admin/giris" }).then(signOut);
          }}
        >
          <LogOut aria-hidden="true" /> Çıxış
        </ActionButton>
      </div>
    </AppDialog>
  );
}

function InstallPrompt({ fullFlow }: { fullFlow: boolean }) {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [visible, setVisible] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);

  useEffect(() => {
    if (localStorage.getItem(INSTALL_DISMISSED_KEY) === "1") return;
    setVisible(true);
    const handler = (event: Event) => {
      event.preventDefault();
      setDeferred(event as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  if (!visible || fullFlow) return null;
  const dismiss = () => {
    localStorage.setItem(INSTALL_DISMISSED_KEY, "1");
    setVisible(false);
  };
  const install = async () => {
    if (deferred) {
      await deferred.prompt();
      const choice = await deferred.userChoice;
      if (choice.outcome === "accepted") dismiss();
    } else {
      setShowInstructions(true);
    }
  };

  return (
    <aside
      className="fixed inset-x-3 bottom-[calc(76px+env(safe-area-inset-bottom))] z-40 rounded-2xl border border-border bg-surface p-4 shadow-card-hover"
      aria-label="Tətbiqi ana ekrana əlavə et"
    >
      <p className="text-sm font-semibold">Usta Tap-ı telefonunuzun ana ekranına əlavə edin</p>
      {showInstructions ? (
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          iPhone-da Paylaş → Ana ekrana əlavə et seçin. Digər brauzerlərdə menyudakı «Tətbiqi
          quraşdır» seçimindən istifadə edin.
        </p>
      ) : null}
      <div className="mt-3 flex gap-2">
        <ActionButton className="flex-1" onClick={() => void install()}>
          Əlavə et
        </ActionButton>
        <ActionButton variant="secondary" className="flex-1" onClick={dismiss}>
          Sonra
        </ActionButton>
      </div>
    </aside>
  );
}

export function MobileActionBar({ children }: { children: ReactNode }) {
  return (
    <div className="fixed inset-x-0 bottom-[var(--keyboard-offset,0px)] z-40 border-t border-border bg-surface p-4 pb-[calc(16px+env(safe-area-inset-bottom))]">
      {children}
    </div>
  );
}

export function FlowActionBar({ children }: { children: ReactNode }) {
  return (
    <div className="fixed inset-x-0 bottom-[var(--keyboard-offset,0px)] z-40 border-t border-border bg-surface p-4 pb-[calc(16px+env(safe-area-inset-bottom))] md:static md:border-0 md:bg-transparent md:p-0">
      {children}
    </div>
  );
}
