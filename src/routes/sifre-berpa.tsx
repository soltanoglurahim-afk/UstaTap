import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";

import { ActionButton } from "@/components/action-button";
import { AuthLayout } from "@/components/auth-layout";
import { useAuth } from "@/components/auth-context";
import { FormField } from "@/components/form-field";
import { FlowActionBar } from "@/components/mobile-layout";
import { PasswordInput, PasswordStrength } from "@/components/password-input";
import { useToast } from "@/components/toast-context";
import { isValidEmail, validateUserPassword } from "@/lib/request-rules";
import { arrivedFromRecoveryLink, emailLinkFailed } from "@/lib/supabase";

export const Route = createFileRoute("/sifre-berpa")({
  head: () => ({
    meta: [
      { title: "Şifrə bərpası | Usta Tap" },
      {
        name: "description",
        content: "E-poçtunuza göndərilən link ilə Usta Tap şifrənizi yeniləyin.",
      },
      { property: "og:title", content: "Şifrə bərpası | Usta Tap" },
      {
        property: "og:description",
        content: "E-poçt ünvanınızla şifrənizi bərpa edin.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PasswordResetPage,
});

function PasswordResetPage() {
  const { hydrated, email } = useAuth();
  if (!hydrated) return <main className="page-container py-10">Yüklənir...</main>;
  return (
    <AuthLayout>
      {arrivedFromRecoveryLink && email ? <NewPasswordForm /> : <ResetRequestForm />}
    </AuthLayout>
  );
}

function ResetRequestForm() {
  const { sendPasswordReset } = useAuth();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(
    emailLinkFailed ? "Linkin vaxtı bitib. Yenisini istəyin." : null,
  );

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isValidEmail(email)) {
      setError("E-poçt ünvanını tam yazın.");
      return;
    }
    setBusy(true);
    const failure = await sendPasswordReset(email);
    setBusy(false);
    setError(failure);
    setSent(failure === null);
  };

  if (sent) {
    return (
      <div role="status">
        <h2 className="font-heading text-3xl font-semibold">Məktuba baxın</h2>
        <p className="mt-3 text-base leading-7 text-muted-foreground">
          Bu e-poçtla hesab varsa, şifrəni yeniləmək üçün link göndərdik. «Spam» qovluğuna da baxın.
        </p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="font-heading text-3xl font-semibold">Şifrəni bərpa edin</h2>
      <p className="mt-2 text-base leading-7 text-muted-foreground">
        Qeydiyyatda yazdığınız e-poçtu daxil edin, sizə link göndərək.
      </p>
      <form onSubmit={(event) => void submit(event)} noValidate className="mt-7">
        <FormField id="reset-email" label="E-poçt" error={error ?? undefined}>
          <input
            id="reset-email"
            type="email"
            className="field-control"
            autoComplete="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setError(null);
            }}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "reset-email-error" : undefined}
          />
        </FormField>
        <FlowActionBar>
          <ActionButton type="submit" fullWidth className="mt-7" disabled={busy}>
            Link göndər
          </ActionButton>
        </FlowActionBar>
      </form>
    </div>
  );
}

function NewPasswordForm() {
  const { setNewPassword } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const problem =
      validateUserPassword(password) ??
      (password === repeatPassword ? null : "Şifrələr eyni deyil");
    setError(problem);
    if (problem) return;
    setBusy(true);
    const failure = await setNewPassword(password);
    setBusy(false);
    setError(failure);
    if (failure) return;
    showToast("Şifrəniz yeniləndi");
    void navigate({ to: "/" });
  };

  return (
    <div>
      <h2 className="font-heading text-3xl font-semibold">Yeni şifrə yaradın</h2>
      <p className="mt-2 text-base text-muted-foreground">Ən azı 8 simvol, hərf və rəqəm yazın.</p>
      <form onSubmit={(event) => void submit(event)} noValidate className="mt-7 space-y-5">
        <div>
          <FormField id="reset-password" label="Yeni şifrə">
            <PasswordInput
              id="reset-password"
              value={password}
              onChange={setPassword}
              autoComplete="new-password"
              describedBy="password-strength"
            />
          </FormField>
          <div className="mt-2">
            <PasswordStrength password={password} />
          </div>
        </div>
        <FormField id="reset-password-repeat" label="Şifrəni təkrarla">
          <PasswordInput
            id="reset-password-repeat"
            value={repeatPassword}
            onChange={setRepeatPassword}
            autoComplete="new-password"
          />
        </FormField>
        {error ? (
          <p className="text-sm font-medium text-error" role="alert">
            {error}
          </p>
        ) : null}
        <FlowActionBar>
          <ActionButton type="submit" fullWidth disabled={busy}>
            Şifrəni yenilə
          </ActionButton>
        </FlowActionBar>
      </form>
    </div>
  );
}
