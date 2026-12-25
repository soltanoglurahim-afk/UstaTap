const GENERAL_ERROR = "Alınmadı. İnternetinizi yoxlayıb yenidən cəhd edin.";

const AUTH_MESSAGES: Record<string, string> = {
  invalid_credentials: "E-poçt və ya şifrə səhvdir.",
  email_not_confirmed: "E-poçtunuz hələ təsdiqlənməyib. Sizə göndərilən məktubdakı linkə keçin.",
  user_already_exists: "Bu e-poçtla hesab var. Daxil olun.",
  email_exists: "Bu e-poçtla hesab var. Daxil olun.",
  email_address_invalid: "E-poçt ünvanı düzgün deyil.",
  email_address_not_authorized:
    "Bu ünvana hələ məktub göndərə bilmirik. Zəhmət olmasa, bir az sonra yenidən cəhd edin.",
  over_email_send_rate_limit: "Çox məktub göndərildi. Bir saatdan sonra yenidən cəhd edin.",
  over_request_rate_limit: "Çox cəhd edildi. Bir neçə dəqiqə gözləyin.",
  weak_password: "Şifrə çox sadədir. Daha uzun və fərqli şifrə yazın.",
  same_password: "Yeni şifrə köhnəsindən fərqli olmalıdır.",
  signup_disabled: "Qeydiyyat müvəqqəti bağlıdır.",
};

/** Turns a Supabase error into a sentence for the user. */
export function errorMessage(error: unknown): string {
  if (typeof error !== "object" || error === null) return GENERAL_ERROR;
  const { code, message } = error as { code?: unknown; message?: unknown };
  if (typeof code !== "string") return GENERAL_ERROR;
  const known = AUTH_MESSAGES[code];
  if (known) return known;
  // Our database functions raise their own Azerbaijani sentences with these two codes. Postgres
  // uses 42501 for its own English messages as well.
  const isOurs =
    code === "P0001" ||
    (code === "42501" && !/^(permission denied|new row)/.test(String(message ?? "")));
  if (isOurs && typeof message === "string") return message;
  if (code === "23505") return "Bu məlumat artıq əlavə edilib.";
  if (code === "23514") return "Yazdığınız məlumat qaydaya uyğun deyil. Yoxlayıb yenidən göndərin.";
  return GENERAL_ERROR;
}
