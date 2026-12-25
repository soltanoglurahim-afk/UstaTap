import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Check, Home, MailCheck, Wrench } from "lucide-react";
import { z } from "zod";

import { ActionButton } from "@/components/action-button";
import { AuthLayout } from "@/components/auth-layout";
import { useAuth } from "@/components/auth-context";
import { FormField } from "@/components/form-field";
import { FlowActionBar } from "@/components/mobile-layout";
import { PasswordInput, PasswordStrength } from "@/components/password-input";
import { useToast } from "@/components/toast-context";
import { readDraft, type UserRole } from "@/lib/auth-data";
import { directoryQuery } from "@/lib/queries";
import { isValidEmail, isValidPhone, PHONE_ERROR, validateUserPassword } from "@/lib/request-rules";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/qeydiyyat")({
  validateSearch: z.object({ rol: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Hesab yaradın | Usta Tap" },
      {
        name: "description",
        content: "E-poçt və şifrə ilə Usta Tap hesabı yaradın.",
      },
      { property: "og:title", content: "Hesab yaradın | Usta Tap" },
      {
        property: "og:description",
        content: "Sakin və ya usta kimi təhlükəsiz hesab yaradın.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RegistrationPage,
});

type Step = "role" | "details" | "email";
type DetailField = "name" | "email" | "password" | "repeatPassword" | "phone" | "district";

const EMPTY_DETAILS: Record<DetailField, string> = {
  name: "",
  email: "",
  password: "",
  repeatPassword: "",
  phone: "",
  district: "",
};

function validateDetails(details: Record<DetailField, string>) {
  const errors: Partial<Record<DetailField, string>> = {};
  if (details.name.trim().split(/\s+/).length < 2) errors.name = "Ad və soyadınızı tam yazın.";
  if (!isValidEmail(details.email)) errors.email = "E-poçt ünvanını tam yazın.";
  const passwordError = validateUserPassword(details.password);
  if (passwordError) errors.password = passwordError;
  if (details.password !== details.repeatPassword) errors.repeatPassword = "Şifrələr eyni deyil";
  if (!isValidPhone(details.phone)) errors.phone = PHONE_ERROR;
  if (!details.district) errors.district = "Rayonu seçin.";
  return errors;
}

function RegistrationPage() {
  const { hydrated, user, admin, signUp } = useAuth();
  const { showToast } = useToast();
  const directory = useQuery(directoryQuery);
  const search = Route.useSearch();
  const initialRole: UserRole | null =
    search.rol === "usta" || search.rol === "sakin" ? search.rol : null;
  const [role, setRole] = useState<UserRole | null>(initialRole);
  const [step, setStep] = useState<Step>(initialRole ? "details" : "role");
  const [details, setDetails] = useState(EMPTY_DETAILS);
  const [detailErrors, setDetailErrors] = useState<Partial<Record<DetailField, string>>>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!hydrated) return <main className="page-container py-10">Yüklənir...</main>;
  if (user?.role === "usta") return <Navigate to="/usta/profil" />;
  // The login page knows where a signed-in person goes next.
  if (user || admin) return <Navigate to="/giris" search={{}} />;

  const { name, email, password, repeatPassword, phone, district } = details;
  const setDetailField = (field: DetailField, value: string) => {
    setDetails((current) => ({ ...current, [field]: value }));
    setDetailErrors((current) => ({ ...current, [field]: undefined }));
    setError(null);
  };

  const register = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const errors = validateDetails(details);
    setDetailErrors(errors);
    if (!role || Object.keys(errors).length > 0) return;
    setBusy(true);
    const result = await signUp({
      role,
      name,
      email,
      password,
      phone,
      districtId: Number(district),
    });
    setBusy(false);
    setError(result.error);
    if (result.error !== null) return;
    if (result.needsConfirmation) setStep("email");
    else showToast("Hesabınız yaradıldı. Xoş gəldiniz!");
  };

  const totalSteps = 3;
  const currentStep = step === "role" ? 1 : step === "details" ? 2 : 3;
  return (
    <AuthLayout>
      <div
        className="mb-7 flex items-center gap-2"
        aria-label={`Addım ${currentStep} / ${totalSteps}`}
      >
        {Array.from({ length: totalSteps }, (_, index) => (
          <span
            key={index}
            className={cn(
              "h-1.5 flex-1 rounded-full",
              index < currentStep ? "bg-primary" : "bg-disabled-bg",
            )}
          />
        ))}
      </div>

      {step === "role" ? (
        <div>
          <h2 className="font-heading text-3xl font-semibold">Hesab yaradın</h2>
          <p className="mt-2 text-base text-muted-foreground">
            Necə istifadə edəcəyinizi seçin. Rolu sonra dəyişmək olmur.
          </p>
          <div className="mt-7 grid gap-3 sm:grid-cols-2" role="group" aria-label="Hesab növü">
            {(
              [
                {
                  value: "sakin",
                  title: "Sakinəm",
                  text: "Təmir müraciəti yaradıram və usta seçirəm",
                  icon: Home,
                },
                {
                  value: "usta",
                  title: "Ustayam",
                  text: "Uyğun müraciətlərə cavab verirəm",
                  icon: Wrench,
                },
              ] as const
            ).map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setRole(option.value)}
                aria-pressed={role === option.value}
                className={cn(
                  "relative min-h-44 rounded-2xl border-2 p-5 text-left",
                  role === option.value
                    ? "border-primary bg-primary-tint"
                    : "border-border bg-surface",
                )}
              >
                <option.icon className="size-7 text-primary" aria-hidden="true" />
                <span className="mt-4 block font-heading text-xl font-semibold">
                  {option.title}
                </span>
                <span className="mt-2 block text-sm leading-6 text-muted-foreground">
                  {option.text}
                </span>
                {role === option.value ? (
                  <span
                    className="absolute right-3 top-3 grid size-7 place-items-center rounded-full bg-primary text-primary-foreground"
                    aria-label="Seçildi"
                  >
                    <Check className="size-4" aria-hidden="true" />
                  </span>
                ) : null}
              </button>
            ))}
          </div>
          <FlowActionBar>
            <ActionButton
              fullWidth
              className="mt-7"
              disabled={!role}
              onClick={() => setStep("details")}
            >
              Davam et
            </ActionButton>
          </FlowActionBar>
        </div>
      ) : null}

      {step === "details" ? (
        <div>
          <h2 className="font-heading text-3xl font-semibold">Hesab məlumatı</h2>
          <p className="mt-2 text-base text-muted-foreground">
            {role === "usta" ? "Usta" : "Sakin"} hesabınız üçün məlumatları yazın.
          </p>
          {role === "sakin" && readDraft() ? (
            <p className="mt-5 rounded-xl bg-primary-tint p-4 text-sm font-medium leading-6 text-primary-hover">
              Müraciətinizi göndərmək üçün daxil olun və ya qeydiyyatdan keçin.
            </p>
          ) : null}
          <form onSubmit={(event) => void register(event)} noValidate className="mt-7 space-y-5">
            <FormField id="register-name" label="Ad və soyad" error={detailErrors.name}>
              <input
                id="register-name"
                className="field-control"
                autoComplete="name"
                maxLength={100}
                value={name}
                onChange={(event) => setDetailField("name", event.target.value)}
                placeholder="Nərmin Əliyeva"
                aria-invalid={Boolean(detailErrors.name)}
                aria-describedby={detailErrors.name ? "register-name-error" : undefined}
              />
            </FormField>

            <FormField
              id="register-email"
              label="E-poçt"
              help="Bu ünvana təsdiq linki göndərəcəyik."
              error={detailErrors.email}
            >
              <input
                id="register-email"
                type="email"
                className="field-control"
                autoComplete="email"
                maxLength={254}
                value={email}
                onChange={(event) => setDetailField("email", event.target.value)}
                placeholder="ad@example.com"
                aria-invalid={Boolean(detailErrors.email)}
                aria-describedby={
                  detailErrors.email ? "register-email-error" : "register-email-help"
                }
              />
            </FormField>

            <div>
              <FormField id="register-password" label="Şifrə" error={detailErrors.password}>
                <PasswordInput
                  id="register-password"
                  value={password}
                  onChange={(value) => setDetailField("password", value)}
                  autoComplete="new-password"
                  invalid={Boolean(detailErrors.password)}
                  describedBy="password-strength"
                />
              </FormField>
              <div className="mt-2">
                <PasswordStrength password={password} />
              </div>
            </div>

            <FormField
              id="register-password-repeat"
              label="Şifrəni təkrarla"
              error={
                detailErrors.repeatPassword ??
                (repeatPassword && password !== repeatPassword ? "Şifrələr eyni deyil" : undefined)
              }
            >
              <PasswordInput
                id="register-password-repeat"
                value={repeatPassword}
                onChange={(value) => setDetailField("repeatPassword", value)}
                autoComplete="new-password"
                invalid={
                  Boolean(detailErrors.repeatPassword) ||
                  Boolean(repeatPassword && password !== repeatPassword)
                }
                describedBy={
                  detailErrors.repeatPassword || (repeatPassword && password !== repeatPassword)
                    ? "register-password-repeat-error"
                    : undefined
                }
              />
            </FormField>

            <FormField
              id="register-phone"
              label="Telefon nömrəsi"
              help="Nömrəniz ustaya yalnız onu seçdikdən sonra görünəcək."
              error={detailErrors.phone}
            >
              <input
                id="register-phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                maxLength={30}
                className="field-control"
                value={phone}
                onChange={(event) => setDetailField("phone", event.target.value)}
                placeholder="+994 50 123 45 67"
                aria-invalid={Boolean(detailErrors.phone)}
                aria-describedby={
                  detailErrors.phone ? "register-phone-error" : "register-phone-help"
                }
              />
            </FormField>
            <FormField id="register-district" label="Rayon" error={detailErrors.district}>
              <select
                id="register-district"
                className="field-control"
                value={district}
                onChange={(event) => setDetailField("district", event.target.value)}
                aria-invalid={Boolean(detailErrors.district)}
              >
                <option value="" disabled>
                  Rayon seçin
                </option>
                {directory.data?.districts.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </FormField>
            {error ? (
              <p className="text-sm font-medium text-error" role="alert">
                {error}
              </p>
            ) : null}
            <FlowActionBar>
              <ActionButton type="submit" fullWidth disabled={busy}>
                {busy ? "Göndərilir..." : "Hesab yarat"}
              </ActionButton>
            </FlowActionBar>
          </form>
        </div>
      ) : null}

      {step === "email" ? (
        <div>
          <span className="grid size-16 place-items-center rounded-full bg-primary-tint text-primary">
            <MailCheck className="size-8" aria-hidden="true" />
          </span>
          <h2 className="mt-5 font-heading text-3xl font-semibold">E-poçtunuzu təsdiqləyin</h2>
          <p className="mt-3 text-base leading-7 text-muted-foreground">
            <strong className="break-all text-foreground">{email.trim()}</strong> ünvanına məktub
            göndərdik. Məktubdakı linkə keçin, hesabınız açılacaq.
          </p>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Məktub gəlmədisə, «Spam» qovluğuna da baxın.
          </p>
          <ActionButton asChild fullWidth variant="secondary" className="mt-7">
            <Link to="/giris" search={{}}>
              Girişə keç
            </Link>
          </ActionButton>
        </div>
      ) : null}
    </AuthLayout>
  );
}
