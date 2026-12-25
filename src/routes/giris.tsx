import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { z } from "zod";

import { ActionButton } from "@/components/action-button";
import { AuthLayout } from "@/components/auth-layout";
import { useAuth } from "@/components/auth-context";
import { FormField } from "@/components/form-field";
import { FlowActionBar } from "@/components/mobile-layout";
import { PasswordInput } from "@/components/password-input";
import { useToast } from "@/components/toast-context";
import { readDraft, safeRedirect } from "@/lib/auth-data";
import { isValidEmail } from "@/lib/request-rules";
import { emailLinkFailed } from "@/lib/supabase";

export const Route = createFileRoute("/giris")({
  validateSearch: z.object({
    redirect: z.string().optional(),
    muraciet: z.string().optional(),
  }),
  head: () => ({
    meta: [
      { title: "Daxil olun | Usta Tap" },
      {
        name: "description",
        content: "E-poçtunuz və şifrənizlə Usta Tap hesabınıza daxil olun.",
      },
      { property: "og:title", content: "Daxil olun | Usta Tap" },
      {
        property: "og:description",
        content: "Sakin və ya usta hesabınıza e-poçt və şifrə ilə daxil olun.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const { hydrated, user, admin, email: signedInEmail, signIn, signOut } = useAuth();
  const { showToast } = useToast();
  const search = Route.useSearch();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(
    emailLinkFailed ? "Linkin vaxtı bitib və ya link artıq istifadə olunub." : null,
  );

  if (!hydrated) return <main className="page-container py-10">Yüklənir...</main>;
  if (user?.role === "usta") return <Navigate to="/usta" />;
  if (user) {
    if (readDraft()) return <Navigate to="/muraciet-yarat" search={{}} />;
    return <Navigate to="/" href={safeRedirect(search.redirect) ?? "/"} />;
  }
  if (admin) return <Navigate to="/admin" />;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isValidEmail(email) || !password) {
      setError("E-poçt və şifrənizi yazın.");
      return;
    }
    setBusy(true);
    const failure = await signIn(email, password);
    setBusy(false);
    setError(failure);
    // The checks above take it from here once the account has loaded.
    if (!failure) showToast("Xoş gəldiniz!");
  };
  return (
    <AuthLayout>
      <h2 className="font-heading text-3xl font-semibold">Daxil olun</h2>
      <p className="mt-2 text-base text-muted-foreground">
        Sakin və usta hesabı üçün eyni girişdən istifadə edin.
      </p>
      {signedInEmail ? (
        <div className="mt-5 rounded-xl border border-urgent-border bg-accent-tint p-4 text-sm leading-6 text-accent-ink">
          <p>{signedInEmail} hesabının məlumatı yüklənmədi və ya bu hesabda rol yoxdur.</p>
          <button
            type="button"
            onClick={() => void signOut()}
            className="min-h-11 font-semibold underline underline-offset-4"
          >
            Hesabdan çıx
          </button>
        </div>
      ) : null}
      {search.muraciet === "1" ? (
        <p className="mt-5 rounded-xl border border-primary-tint bg-primary-tint p-4 text-sm font-medium leading-6 text-primary-hover">
          Müraciətinizi göndərmək üçün daxil olun və ya qeydiyyatdan keçin.
        </p>
      ) : null}
      <form onSubmit={(event) => void submit(event)} noValidate className="mt-7 space-y-5">
        <FormField id="login-email" label="E-poçt">
          <input
            id="login-email"
            type="email"
            className="field-control"
            autoComplete="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setError(null);
            }}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "login-error" : undefined}
          />
        </FormField>
        <div>
          <FormField id="login-password" label="Şifrə">
            <PasswordInput
              id="login-password"
              value={password}
              onChange={(value) => {
                setPassword(value);
                setError(null);
              }}
              autoComplete="current-password"
              invalid={Boolean(error)}
              describedBy={error ? "login-error" : undefined}
            />
          </FormField>
          <div className="mt-1 flex justify-end">
            <Link
              to="/sifre-berpa"
              className="inline-flex min-h-11 items-center text-sm font-semibold text-primary-hover underline underline-offset-4"
            >
              Şifrəni unutmusunuz?
            </Link>
          </div>
        </div>
        {error ? (
          <p id="login-error" className="text-sm font-medium text-error" role="alert">
            {error}
          </p>
        ) : null}
        <FlowActionBar>
          <ActionButton type="submit" fullWidth disabled={busy}>
            {busy ? "Yoxlanılır..." : "Daxil ol"}
          </ActionButton>
        </FlowActionBar>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Hesabınız yoxdur?{" "}
        <Link
          to="/qeydiyyat"
          search={{}}
          className="inline-flex min-h-11 items-center font-semibold text-primary-hover underline underline-offset-4"
        >
          Qeydiyyat
        </Link>
      </p>
    </AuthLayout>
  );
}
