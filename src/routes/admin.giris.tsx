import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { ShieldCheck } from "lucide-react";

import { ActionButton } from "@/components/action-button";
import { BrandLogo } from "@/components/brand-logo";
import { useAuth } from "@/components/auth-context";
import { FormField } from "@/components/form-field";
import { FlowActionBar } from "@/components/mobile-layout";
import { PasswordInput } from "@/components/password-input";
import { isValidEmail } from "@/lib/request-rules";

export const Route = createFileRoute("/admin/giris")({
  head: () => ({
    meta: [
      { title: "Admin girişi | Usta Tap" },
      { name: "description", content: "Usta Tap idarəetmə panelinə təhlükəsiz giriş." },
      { name: "robots", content: "noindex,nofollow" },
      { property: "og:title", content: "Admin girişi | Usta Tap" },
      { property: "og:description", content: "Usta Tap idarəetmə panelinə giriş." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminLoginPage,
});

function AdminLoginPage() {
  const { hydrated, admin, email: signedInEmail, signIn, signOut } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!hydrated)
    return (
      <main className="grid min-h-screen place-items-center bg-foreground text-primary-foreground">
        Yüklənir...
      </main>
    );
  if (admin) return <Navigate to="/admin" />;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isValidEmail(email) || !password) {
      setError("E-poçt və şifrənizi yazın.");
      return;
    }
    setBusy(true);
    setError(await signIn(email, password));
    setBusy(false);
  };
  return (
    <main className="grid min-h-screen place-items-center bg-foreground px-4 py-10">
      <section className="w-full max-w-[400px] rounded-2xl bg-surface p-7 shadow-story">
        <div className="flex items-center justify-between gap-3">
          <BrandLogo />
          <span className="inline-flex items-center gap-1 rounded-full bg-background px-3 py-1 text-xs font-semibold uppercase text-muted-foreground">
            <ShieldCheck className="size-3.5" aria-hidden="true" /> admin
          </span>
        </div>
        <h1 className="mt-8 font-heading text-2xl font-semibold">Admin kimi daxil ol</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          İdarəetmə məlumatlarınızı yazın.
        </p>
        {signedInEmail ? (
          <div className="mt-5 rounded-xl border border-urgent-border bg-accent-tint p-4 text-sm leading-6 text-accent-ink">
            <p>{signedInEmail} hesabında admin hüququ yoxdur.</p>
            <button
              type="button"
              onClick={() => void signOut()}
              className="min-h-11 font-semibold underline underline-offset-4"
            >
              Hesabdan çıx
            </button>
          </div>
        ) : null}
        <form onSubmit={(event) => void submit(event)} noValidate className="mt-6 space-y-5">
          <FormField id="admin-email" label="E-poçt">
            <input
              id="admin-email"
              type="email"
              className="field-control"
              autoComplete="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setError(null);
              }}
            />
          </FormField>
          <FormField id="admin-password" label="Şifrə">
            <PasswordInput
              id="admin-password"
              value={password}
              onChange={(value) => {
                setPassword(value);
                setError(null);
              }}
              autoComplete="current-password"
            />
          </FormField>
          {error ? (
            <p className="rounded-xl bg-error-tint p-3 text-sm font-medium text-error" role="alert">
              {error}
            </p>
          ) : null}
          <FlowActionBar>
            <ActionButton type="submit" fullWidth disabled={busy}>
              {busy ? "Yoxlanılır..." : "Daxil ol"}
            </ActionButton>
          </FlowActionBar>
        </form>
      </section>
    </main>
  );
}
