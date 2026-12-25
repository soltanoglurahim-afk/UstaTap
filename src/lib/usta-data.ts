import type { Enums } from "@/lib/database.types";

export type RequestTiming = Enums<"request_timing">;
export type RequestStatus = Enums<"request_status">;
export type ArrivalDay = Enums<"arrival_day">;
export type MasterStatus = Enums<"master_status">;
export type MasterResponseStatus = "pending" | "selected" | "other" | "closed";
export type DirectoryKind = "areas" | "districts";

export const TIMINGS: readonly RequestTiming[] = ["Təcili", "Bu həftə", "Razılaşma ilə"];
export const ARRIVAL_DAYS: readonly ArrivalDay[] = ["Bu gün", "Sabah", "Bu həftə"];

export interface NamedItem {
  id: number;
  name: string;
}

export interface Area extends NamedItem {
  kind: string;
}

/** What the resident fills in. Photos stay files until the request is sent. */
export interface RequestForm {
  areaId: number | null;
  districtId: number | null;
  description: string;
  images: File[];
  timing: RequestTiming;
  phone: string;
}

export interface Master {
  id: string;
  name: string;
  bio: string;
  rating: number | null;
  reviewCount: number;
  areas: NamedItem[];
  districts: NamedItem[];
  urgent: boolean;
  status: MasterStatus;
  createdAt: string;
}

export interface Offer {
  id: string;
  requestId: string;
  master: Master;
  price: string;
  arrival: string;
  message: string;
}

export interface ResidentRequest {
  id: string;
  area: string;
  district: string;
  description: string;
  timing: RequestTiming;
  status: RequestStatus;
  matchedCount: number;
  imagePaths: string[];
  offers: Offer[];
  selectedOffer: Offer | null;
  review: { rating: number; body: string } | null;
}

export interface MasterRequest {
  id: string;
  title: string;
  area: string;
  district: string;
  description: string;
  timing: RequestTiming;
  createdAt: string;
  responseCount: number;
  imagePaths: string[];
}

export interface MasterResponseItem {
  id: string;
  requestId: string;
  title: string;
  place: string;
  price: string;
  arrival: string;
  status: MasterResponseStatus;
}

export interface Review {
  id: string;
  author: string;
  rating: number;
  text: string;
  reply: string | null;
}

/** A request has no title of its own: the start of its description stands in for one. */
export function requestTitle(description: string): string {
  const firstSentence = description.split(/[.!?\n]/)[0]?.trim() || description;
  return firstSentence.length > 60 ? `${firstSentence.slice(0, 57).trimEnd()}...` : firstSentence;
}

export function formatPrice(min: number, max: number): string {
  return min === max ? `${min} AZN` : `${min}–${max} AZN`;
}

/** Postgres returns times as "18:00:00". */
export function formatArrival(day: ArrivalDay, time: string): string {
  return `${day}, ${time.slice(0, 5)}`;
}

export function formatRating(rating: number): string {
  return rating.toFixed(1).replace(".", ",");
}

export function formatPhone(phone: string): string {
  return phone.replace(/^(\+994)(\d{2})(\d{3})(\d{2})(\d{2})$/, "$1 $2 $3 $4 $5");
}

const MONTHS = ["yan", "fev", "mar", "apr", "may", "iyn", "iyl", "avq", "sen", "okt", "noy", "dek"];

export function formatDate(iso: string): string {
  const date = new Date(iso);
  return `${date.getDate()} ${MONTHS[date.getMonth()]}`;
}

export function timeSince(iso: string, now = Date.now()): string {
  const minutes = Math.max(0, Math.floor((now - Date.parse(iso)) / 60_000));
  if (minutes < 60) return `${Math.max(1, minutes)} dəqiqə`;
  const hours = Math.floor(minutes / 60);
  return hours < 24 ? `${hours} saat` : `${Math.floor(hours / 24)} gün`;
}

/** The hourly job marks old requests as expired; until it runs, the date decides. */
export function currentStatus(
  status: RequestStatus,
  expiresAt: string,
  now = Date.now(),
): RequestStatus {
  return status === "open" && Date.parse(expiresAt) <= now ? "expired" : status;
}

export function responseStatus(
  responseId: string,
  request: { status: RequestStatus; selectedResponseId: string | null },
): MasterResponseStatus {
  if (request.status === "open") return "pending";
  if (request.status === "cancelled" || request.status === "expired") return "closed";
  return request.selectedResponseId === responseId ? "selected" : "other";
}
