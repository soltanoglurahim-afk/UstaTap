import type { NamedItem, Area, RequestForm } from "@/lib/usta-data";

export type RequestErrorField = "area" | "district" | "description" | "phone";
export type RequestErrors = Partial<Record<RequestErrorField, string>>;

export const PHONE_ERROR = "Nömrəni tam yazın: +994 XX XXX XX XX";

export function isValidPhone(phone: string): boolean {
  const normalized = phone.replace(/[\s()-]/g, "");
  return /^\+994\d{9}$/.test(normalized);
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function validateRequest(request: RequestForm): RequestErrors {
  const errors: RequestErrors = {};

  if (!request.areaId) errors.area = "Sahəni seçin";
  if (!request.districtId) errors.district = "Rayonu seçin";
  if (request.description.trim().length < 10) {
    errors.description = "Problemi bir az ətraflı yazın";
  }
  if (!isValidPhone(request.phone)) errors.phone = PHONE_ERROR;

  return errors;
}

export function canSubmitReview(rating: number): boolean {
  return Number.isInteger(rating) && rating >= 1 && rating <= 5;
}

export interface MasterAnswerInput {
  min: string;
  max: string;
}

export function validateMasterAnswer(input: MasterAnswerInput): string | null {
  if (!input.min.trim() || !input.max.trim()) return "Qiymət aralığını yazın";
  const min = Number(input.min);
  const max = Number(input.max);
  if (!Number.isInteger(min) || !Number.isInteger(max) || min < 0 || max < 0) {
    return "Qiyməti tam rəqəmlə yazın";
  }
  if (min > max) return "Minimum qiymət maksimumdan böyük ola bilməz";
  if (max > 1_000_000) return "Qiymət çox böyükdür";
  return null;
}

export function validateMasterProfile(areas: Area[], districts: NamedItem[]): string | null {
  if (areas.length === 0) return "Ən azı bir sahə seçin";
  if (!areas.some((area) => area.kind === "specific")) {
    return "Ümumi təmir üçün ən azı bir konkret sahə də seçin";
  }
  if (districts.length === 0) return "Ən azı bir xidmət rayonu seçin";
  return null;
}

export function validateDirectoryName(name: string, existingNames: string[]): string | null {
  const normalized = name.trim().toLocaleLowerCase("az");
  if (!normalized) return "Adı yazın";
  if (existingNames.some((item) => item.trim().toLocaleLowerCase("az") === normalized)) {
    return "Bu ad artıq mövcuddur";
  }
  return null;
}

export function validateUserPassword(password: string): string | null {
  if (password.length < 8) return "Şifrə ən azı 8 simvol olmalıdır.";
  if (!/\p{L}/u.test(password) || !/\d/.test(password)) {
    return "Şifrədə həm hərf, həm rəqəm olmalıdır.";
  }
  return null;
}

export type PasswordStrength = "weak" | "medium" | "strong";

export function getPasswordStrength(password: string): PasswordStrength {
  const hasUpperAndLower =
    password !== password.toLocaleLowerCase("az") && password !== password.toLocaleUpperCase("az");
  const hasLetterAndDigit = /\p{L}/u.test(password) && /\d/.test(password);
  const hasSymbol = /[^\p{L}\d]/u.test(password);
  if (password.length >= 12 && hasUpperAndLower && hasLetterAndDigit && hasSymbol) return "strong";
  if (password.length >= 10 && hasLetterAndDigit && (hasUpperAndLower || hasSymbol)) {
    return "medium";
  }
  return "weak";
}

export const MAX_REQUEST_IMAGES = 5;
export const MAX_WORK_IMAGES = 10;
export const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

/** The storage buckets enforce the same limits. */
export function validateImage(file: { type: string; size: number }): string | null {
  if (!IMAGE_TYPES[file.type]) return "Şəkil JPG, PNG və ya WEBP olmalıdır.";
  if (file.size > 5 * 1024 * 1024) return "Şəkil 5 MB-dan böyük olmamalıdır.";
  return null;
}
