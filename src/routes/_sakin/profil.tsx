import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { LogOut, MapPin, Phone, ShieldCheck, UserRound } from "lucide-react";

import { AccountSecurity } from "@/components/account-security";
import { ActionButton } from "@/components/action-button";
import { useAuth } from "@/components/auth-context";

export const Route = createFileRoute("/_sakin/profil")({
  head: () => ({
    meta: [
      { title: "Profilim | Usta Tap" },
      { name: "description", content: "Sakin hesabınızın məlumatlarına baxın və çıxış edin." },
      { property: "og:title", content: "Profilim | Usta Tap" },
      { property: "og:description", content: "Sakin profili və hesab məlumatları." },
      { property: "og:type", content: "profile" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResidentProfilePage,
});

function ResidentProfilePage() {
  const { user, admin, signOut } = useAuth();
  const navigate = useNavigate();
  if (!user) return null;
  return (
    <main className="page-container page-enter py-8 md:py-12">
      <div className="mx-auto max-w-xl space-y-6">
        <section className="rounded-2xl border border-border bg-surface p-6 shadow-card">
          <span className="grid size-20 place-items-center rounded-full bg-primary-tint text-primary">
            <UserRound className="size-9" aria-hidden="true" />
          </span>
          <h1 className="mt-5 font-heading text-3xl font-semibold">{user.name}</h1>
          <div className="mt-6 space-y-4 text-base">
            <p className="flex items-center gap-3">
              <Phone className="size-5 text-primary" aria-hidden="true" />
              {user.phone}
            </p>
            <p className="flex items-center gap-3">
              <MapPin className="size-5 text-primary" aria-hidden="true" />
              {user.district}
            </p>
          </div>
          {admin ? (
            <ActionButton asChild fullWidth className="mt-8">
              <Link to="/admin">
                <ShieldCheck aria-hidden="true" /> Admin paneli
              </Link>
            </ActionButton>
          ) : null}
          <ActionButton
            variant="secondary"
            fullWidth
            className={admin ? "mt-3" : "mt-8"}
            onClick={() => {
              void navigate({ to: "/" }).then(signOut);
            }}
          >
            <LogOut aria-hidden="true" /> Çıxış
          </ActionButton>
        </section>
        <AccountSecurity />
      </div>
    </main>
  );
}
