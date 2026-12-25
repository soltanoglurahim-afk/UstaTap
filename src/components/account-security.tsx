import { ChevronDown, KeyRound, Phone } from "lucide-react";
import { useState, type FormEvent } from "react";

import { ActionButton } from "@/components/action-button";
import { useAuth } from "@/components/auth-context";
import { FormField } from "@/components/form-field";
import { PasswordInput, PasswordStrength } from "@/components/password-input";
import { useToast } from "@/components/toast-context";
import { isValidPhone, PHONE_ERROR, validateUserPassword } from "@/lib/request-rules";
import { cn } from "@/lib/utils";

export function AccountSecurity() {
  const { user, changePassword, changePhone } = useAuth();
  const { showToast } = useToast();
  const [panel, setPanel] = useState<"password" | "phone" | null>(null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!user) return null;

  const openPanel = (nextPanel: "password" | "phone") => {
    setPanel((current) => (current === nextPanel ? null : nextPanel));
    setError(null);
  };

  const submitPassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const problem = !currentPassword
      ? "Köhnə şifrənizi yazın."
      : (validateUserPassword(newPassword) ??
        (newPassword === repeatPassword ? null : "Şifrələr eyni deyil"));
    setError(problem);
    if (problem) return;
    setBusy(true);
    const failure = await changePassword(currentPassword, newPassword);
    setBusy(false);
    setError(failure);
    if (failure) return;
    setCurrentPassword("");
    setNewPassword("");
    setRepeatPassword("");
    setPanel(null);
    showToast("Şifrəniz dəyişdirildi");
  };

  const submitPhone = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isValidPhone(phone)) {
      setError(PHONE_ERROR);
      return;
    }
    setBusy(true);
    const failure = await changePhone(phone);
    setBusy(false);
    setError(failure);
    if (failure) return;
    setPhone("");
    setPanel(null);
    showToast("Telefon nömrəniz dəyişdirildi");
  };

  const errorText = error ? (
    <p className="mt-3 text-sm font-medium text-error" role="alert">
      {error}
    </p>
  ) : null;

  return (
    <section
      className="rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6"
      aria-labelledby="security-title"
    >
      <h2 id="security-title" className="font-heading text-xl font-semibold">
        Təhlükəsizlik
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">Hesab məlumatlarınızı yeniləyin.</p>
      <div className="mt-5 grid gap-3">
        <PanelButton
          icon={KeyRound}
          label="Şifrəni dəyiş"
          open={panel === "password"}
          onClick={() => openPanel("password")}
        />
        {panel === "password" ? (
          <form
            onSubmit={(event) => void submitPassword(event)}
            noValidate
            className="space-y-4 rounded-xl bg-background p-4"
          >
            <FormField id="current-password" label="Köhnə şifrə">
              <PasswordInput
                id="current-password"
                value={currentPassword}
                onChange={setCurrentPassword}
                autoComplete="current-password"
              />
            </FormField>
            <div>
              <FormField id="new-password" label="Yeni şifrə">
                <PasswordInput
                  id="new-password"
                  value={newPassword}
                  onChange={setNewPassword}
                  autoComplete="new-password"
                  describedBy="password-strength"
                />
              </FormField>
              <div className="mt-2">
                <PasswordStrength password={newPassword} />
              </div>
            </div>
            <FormField id="repeat-new-password" label="Şifrəni təkrarla">
              <PasswordInput
                id="repeat-new-password"
                value={repeatPassword}
                onChange={setRepeatPassword}
                autoComplete="new-password"
              />
            </FormField>
            {errorText}
            <ActionButton type="submit" fullWidth disabled={busy}>
              Şifrəni yenilə
            </ActionButton>
          </form>
        ) : null}

        <PanelButton
          icon={Phone}
          label="Telefon nömrəsini dəyiş"
          open={panel === "phone"}
          onClick={() => openPanel("phone")}
        />
        {panel === "phone" ? (
          <form
            onSubmit={(event) => void submitPhone(event)}
            noValidate
            className="rounded-xl bg-background p-4"
          >
            <FormField id="security-phone" label="Yeni telefon nömrəsi">
              <input
                id="security-phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                className="field-control"
                placeholder="+994 50 123 45 67"
                value={phone}
                onChange={(event) => {
                  setPhone(event.target.value);
                  setError(null);
                }}
              />
            </FormField>
            {errorText}
            <ActionButton type="submit" fullWidth className="mt-4" disabled={busy}>
              Nömrəni yenilə
            </ActionButton>
          </form>
        ) : null}
      </div>
    </section>
  );
}

function PanelButton({
  icon: Icon,
  label,
  open,
  onClick,
}: {
  icon: typeof Phone;
  label: string;
  open: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={open}
      className="flex min-h-11 items-center justify-between gap-3 rounded-lg border border-border px-4 text-left text-sm font-semibold"
    >
      <span className="flex items-center gap-2">
        <Icon className="size-5 text-primary" aria-hidden="true" /> {label}
      </span>
      <ChevronDown
        className={cn("size-4 transition-transform", open && "rotate-180")}
        aria-hidden="true"
      />
    </button>
  );
}
