import { Link, Navigate, useRouter } from "@tanstack/react-router";
import { LockKeyhole } from "lucide-react";
import { useState, type ReactNode } from "react";

import { useAuth } from "@/components/auth-context";
import { ActionButton } from "@/components/action-button";
import type { AppRole } from "@/lib/auth-data";

interface RequireRoleProps {
  allow: AppRole[];
  children: ReactNode;
  adminArea?: boolean;
}

export function RequireRole({ allow, children, adminArea = false }: RequireRoleProps) {
  const { hydrated, role } = useAuth();

  if (!hydrated) {
    return (
      <main className="page-container py-10" aria-label="Səhifə yüklənir">
        <div className="h-40 animate-pulse rounded-2xl bg-disabled-bg" />
      </main>
    );
  }

  if (!allow.includes(role)) {
    if (role === "guest") {
      return adminArea ? <Navigate to="/admin/giris" /> : <RedirectToLogin />;
    }
    return <RoleDenied role={role} />;
  }

  return children;
}

function RedirectToLogin() {
  const router = useRouter();
  // Remember the page once: following the address would add the login page to itself, forever.
  const [redirect] = useState(() => router.state.location.href);
  return <Navigate to="/giris" search={{ redirect }} />;
}

export function RoleDenied({ role }: { role: Exclude<AppRole, "guest"> }) {
  const destination = role === "sakin" ? "/" : role === "usta" ? "/usta" : "/admin";
  return (
    <main className="page-container flex min-h-[60vh] items-center justify-center py-12">
      <section className="w-full max-w-md rounded-2xl border border-border bg-surface p-8 text-center shadow-card">
        <span className="mx-auto grid size-24 place-items-center rounded-full bg-primary-tint text-primary">
          <LockKeyhole className="size-10" aria-hidden="true" />
        </span>
        <h1 className="mt-6 font-heading text-2xl font-semibold">
          Bu bölmə sizin rolunuz üçün deyil
        </h1>
        <p className="mt-3 text-base leading-7 text-muted-foreground">
          Hesabınızın növünə uyğun səhifəyə qayıdaraq öz funksiyalarınızdan istifadə edə bilərsiniz.
        </p>
        <ActionButton asChild fullWidth className="mt-6">
          <Link to={destination}>Öz səhifəmə qayıt</Link>
        </ActionButton>
      </section>
    </main>
  );
}
