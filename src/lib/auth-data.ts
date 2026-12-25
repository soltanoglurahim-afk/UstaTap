import type { MasterStatus, RequestForm } from "@/lib/usta-data";
import { TIMINGS } from "@/lib/usta-data";

export type UserRole = "sakin" | "usta";
export type AppRole = "guest" | UserRole | "admin";

export interface AppUser {
  id: string;
  role: UserRole;
  name: string;
  phone: string;
  districtId: number | null;
  district: string;
  /** Only masters have one. */
  masterStatus: MasterStatus | null;
}

export interface AdminUser {
  id: string;
  email: string;
  isSuper: boolean;
}

export const INSTALL_DISMISSED_KEY = "ustatap_install_dismissed";
const DRAFT_KEY = "ustatap_request_draft";

export function normalizePhone(phone: string): string {
  return phone.replace(/[\s()-]/g, "");
}

export function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("")
    .toLocaleUpperCase("az");
}

// A visitor may fill in the form before signing in. The text survives a reload; photos cannot be
// kept in localStorage, so they only survive while the page stays open.
let draftImages: File[] = [];

export function saveDraft({ images, ...fields }: RequestForm): void {
  draftImages = images;
  localStorage.setItem(DRAFT_KEY, JSON.stringify(fields));
}

export function readDraft(): RequestForm | null {
  try {
    const value = JSON.parse(
      localStorage.getItem(DRAFT_KEY) ?? "null",
    ) as Partial<RequestForm> | null;
    if (
      typeof value?.areaId !== "number" ||
      typeof value.districtId !== "number" ||
      typeof value.description !== "string" ||
      typeof value.phone !== "string" ||
      !value.timing ||
      !TIMINGS.includes(value.timing)
    ) {
      return null;
    }
    const { areaId, districtId, description, phone, timing } = value;
    return { areaId, districtId, description, phone, timing, images: draftImages };
  } catch {
    return null;
  }
}

export function clearDraft(): void {
  draftImages = [];
  localStorage.removeItem(DRAFT_KEY);
}

/** Where to go after sign-in: only pages of this site, and never another role's area. */
export function safeRedirect(target: string | undefined): string | null {
  if (
    !target ||
    !/^\/(?![/\\])/.test(target) ||
    /^\/(usta(\/?$|\/(cavablarim|profil))|admin)/.test(target)
  )
    return null;
  return target;
}
