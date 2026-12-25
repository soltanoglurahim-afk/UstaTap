import type { PostgrestSingleResponse } from "@supabase/supabase-js";
import { queryOptions } from "@tanstack/react-query";

import { describeNotification } from "@/lib/notifications";
import { supabase } from "@/lib/supabase";
import {
  currentStatus,
  formatArrival,
  formatPrice,
  requestTitle,
  responseStatus,
  type Area,
  type ArrivalDay,
  type Master,
  type MasterRequest,
  type MasterResponseItem,
  type MasterStatus,
  type NamedItem,
  type Offer,
  type ResidentRequest,
  type Review,
} from "@/lib/usta-data";

export async function unwrap<T>(query: PromiseLike<PostgrestSingleResponse<T>>): Promise<T> {
  const { data, error } = await query;
  if (error) throw error;
  return data;
}

async function countRows(
  query: PromiseLike<{ count: number | null; error: unknown }>,
): Promise<number> {
  const { count, error } = await query;
  if (error) throw error;
  return count ?? 0;
}

// Without a time limit a phone that wakes up keeps showing old replies.
const LIVE = { staleTime: 15_000, refetchInterval: 60_000 };

// --- Areas and districts ----------------------------------------------------

export const directoryQuery = queryOptions({
  queryKey: ["directory"],
  staleTime: 5 * 60_000,
  queryFn: async (): Promise<{ areas: Area[]; districts: NamedItem[] }> => {
    const [areas, districts] = await Promise.all([
      unwrap(supabase.from("areas").select("id, name, kind").eq("is_active", true).order("id")),
      unwrap(supabase.from("districts").select("id, name").eq("is_active", true).order("id")),
    ]);
    return { areas, districts };
  },
});

// --- Masters ----------------------------------------------------------------

const MASTER_COLUMNS =
  "user_id, bio, accepts_urgent, status, created_at, profiles(full_name), master_areas(areas(id, name)), master_districts(districts(id, name))";

interface MasterRow {
  user_id: string;
  bio: string;
  accepts_urgent: boolean;
  status: MasterStatus;
  created_at: string;
  profiles: { full_name: string } | null;
  master_areas: { areas: NamedItem | null }[];
  master_districts: { districts: NamedItem | null }[];
}

type Ratings = Map<string, { rating: number; count: number }>;

async function fetchRatings(masterIds: string[]): Promise<Ratings> {
  if (masterIds.length === 0) return new Map();
  const rows = await unwrap(
    supabase
      .from("master_ratings")
      .select("master_id, rating, review_count")
      .in("master_id", [...new Set(masterIds)]),
  );
  return new Map(
    rows.map((row) => [
      row.master_id ?? "",
      { rating: Number(row.rating), count: row.review_count ?? 0 },
    ]),
  );
}

function toMaster(row: MasterRow, ratings: Ratings): Master {
  const rating = ratings.get(row.user_id);
  return {
    id: row.user_id,
    name: row.profiles?.full_name ?? "Usta",
    bio: row.bio,
    rating: rating?.rating ?? null,
    reviewCount: rating?.count ?? 0,
    areas: row.master_areas.flatMap((item) => item.areas ?? []),
    districts: row.master_districts.flatMap((item) => item.districts ?? []),
    urgent: row.accepts_urgent,
    status: row.status,
    createdAt: row.created_at,
  };
}

export interface MasterPage {
  master: Master;
  workImages: { id: string; path: string }[];
  reviews: Review[];
  /** Why the admin rejected the profile. Only the master and admins can read it. */
  rejection: { reason: string | null; note: string | null } | null;
}

export const masterQuery = (id: string) =>
  queryOptions({
    queryKey: ["master", id],
    queryFn: async (): Promise<MasterPage | null> => {
      const row = await unwrap(
        supabase
          .from("master_profiles")
          .select(`${MASTER_COLUMNS}, master_work_images(id, path)`)
          .eq("user_id", id)
          .maybeSingle(),
      );
      if (!row) return null;
      const [ratings, reviews, decisions] = await Promise.all([
        fetchRatings([id]),
        unwrap(
          supabase
            .from("reviews")
            .select("id, author_label, rating, body, reply")
            .eq("master_id", id)
            .eq("is_hidden", false)
            .order("created_at", { ascending: false })
            .limit(50),
        ),
        row.status === "rejected"
          ? unwrap(
              supabase
                .from("master_decisions")
                .select("reason, note")
                .eq("master_id", id)
                .order("created_at", { ascending: false })
                .limit(1),
            )
          : [],
      ]);
      return {
        master: toMaster(row, ratings),
        workImages: row.master_work_images,
        reviews: reviews.map((review) => ({
          id: review.id,
          author: review.author_label,
          rating: review.rating,
          text: review.body,
          reply: review.reply,
        })),
        rejection: decisions[0] ?? null,
      };
    },
  });

// --- Resident ---------------------------------------------------------------

export const myRequestsQuery = (userId: string) =>
  queryOptions({
    queryKey: ["my-requests", userId],
    ...LIVE,
    queryFn: async (): Promise<ResidentRequest[]> => {
      const rows = await unwrap(
        supabase
          .from("requests")
          .select(
            `id, description, timing, status, matched_count, expires_at, selected_response_id,
             areas(name), districts(name), request_images(path, position), reviews(rating, body),
             responses!responses_request_id_fkey(
               id, price_min, price_max, arrival_day, arrival_time, message, created_at,
               master_profiles(${MASTER_COLUMNS})
             )`,
          )
          .eq("resident_id", userId)
          .order("created_at", { ascending: false })
          .limit(50),
      );
      const ratings = await fetchRatings(
        rows.flatMap((row) => row.responses.flatMap((item) => item.master_profiles?.user_id ?? [])),
      );
      return rows.map((row) => {
        const offers = [...row.responses]
          .sort((a, b) => a.created_at.localeCompare(b.created_at))
          .flatMap((response): Offer[] =>
            response.master_profiles
              ? [
                  {
                    id: response.id,
                    requestId: row.id,
                    master: toMaster(response.master_profiles, ratings),
                    price: formatPrice(response.price_min, response.price_max),
                    arrival: formatArrival(response.arrival_day, response.arrival_time),
                    message: response.message,
                  },
                ]
              : [],
          );
        return {
          id: row.id,
          area: row.areas?.name ?? "",
          district: row.districts?.name ?? "",
          description: row.description,
          timing: row.timing,
          status: currentStatus(row.status, row.expires_at),
          matchedCount: row.matched_count,
          imagePaths: imagePaths(row.request_images),
          offers,
          selectedOffer: offers.find((offer) => offer.id === row.selected_response_id) ?? null,
          review: row.reviews,
        };
      });
    },
  });

function imagePaths(images: { path: string; position: number }[]): string[] {
  return [...images].sort((a, b) => a.position - b.position).map((image) => image.path);
}

/** The other side's name and phone; the database returns it only after a master is selected. */
export const contactQuery = (requestId: string) =>
  queryOptions({
    queryKey: ["contact", requestId],
    queryFn: async () => {
      const rows = await unwrap(supabase.rpc("get_request_contact", { p_request_id: requestId }));
      return rows[0] ?? null;
    },
  });

export const requestImagesQuery = (paths: string[]) =>
  queryOptions({
    queryKey: ["request-images", paths],
    enabled: paths.length > 0,
    staleTime: 50 * 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.storage
        .from("request-images")
        .createSignedUrls(paths, 60 * 60);
      if (error) throw error;
      return paths.map((path, index) => ({ key: path, url: data[index]?.signedUrl || null }));
    },
  });

// --- Master's own area ------------------------------------------------------

export const newRequestsQuery = (masterId: string) =>
  queryOptions({
    queryKey: ["new-requests", masterId],
    ...LIVE,
    queryFn: async (): Promise<MasterRequest[]> => {
      const own = await unwrap(
        supabase
          .from("master_profiles")
          .select("status, master_areas(area_id), master_districts(district_id)")
          .eq("user_id", masterId)
          .maybeSingle(),
      );
      if (own?.status !== "approved") return [];
      const areaIds = new Set(own.master_areas.map((item) => item.area_id));
      const rows = await unwrap(
        supabase
          .from("requests")
          .select(
            `id, description, timing, created_at, response_count, area_id,
             areas(name, kind), districts(name), request_images(path, position),
             responses!responses_request_id_fkey(master_id)`,
          )
          .eq("status", "open")
          .gt("expires_at", new Date().toISOString())
          .in(
            "district_id",
            own.master_districts.map((item) => item.district_id),
          )
          .order("created_at", { ascending: false })
          .limit(100),
      );
      // Row level security already limits a master to matching requests. A master who is also an
      // admin can read every request, so match here as well.
      return rows
        .filter(
          (row) =>
            (areaIds.has(row.area_id) || row.areas?.kind === "unknown") &&
            !row.responses.some((response) => response.master_id === masterId),
        )
        .map((row) => ({
          id: row.id,
          title: requestTitle(row.description),
          area: row.areas?.name ?? "",
          district: row.districts?.name ?? "",
          description: row.description,
          timing: row.timing,
          createdAt: row.created_at,
          responseCount: row.response_count,
          imagePaths: imagePaths(row.request_images),
        }));
    },
  });

export const myResponsesQuery = (masterId: string) =>
  queryOptions({
    queryKey: ["my-responses", masterId],
    ...LIVE,
    queryFn: async (): Promise<MasterResponseItem[]> => {
      const rows = await unwrap(
        supabase
          .from("responses")
          .select(
            `id, price_min, price_max, arrival_day, arrival_time, request_id,
             requests!responses_request_id_fkey(
               description, status, expires_at, selected_response_id, areas(name), districts(name)
             )`,
          )
          .eq("master_id", masterId)
          .order("created_at", { ascending: false })
          .limit(100),
      );
      return rows.map((row) => ({
        id: row.id,
        requestId: row.request_id,
        title: requestTitle(row.requests.description),
        place: placeOf(row.requests),
        price: formatPrice(row.price_min, row.price_max),
        arrival: formatArrival(row.arrival_day as ArrivalDay, row.arrival_time),
        status: responseStatus(row.id, {
          status: currentStatus(row.requests.status, row.requests.expires_at),
          selectedResponseId: row.requests.selected_response_id,
        }),
      }));
    },
  });

function placeOf(
  request: { areas: { name: string } | null; districts: { name: string } | null } | null,
): string {
  return [request?.areas?.name, request?.districts?.name].filter(Boolean).join(" · ");
}

// --- Notifications ----------------------------------------------------------

export const notificationsQuery = (userId: string) =>
  queryOptions({
    queryKey: ["notifications", userId],
    ...LIVE,
    queryFn: async () => {
      const rows = await unwrap(
        supabase
          .from("notifications")
          .select(
            "id, kind, request_id, read_at, created_at, requests(areas(name), districts(name))",
          )
          .eq("user_id", userId)
          .order("created_at", { ascending: false })
          .limit(30),
      );
      return rows.map((row) => ({
        id: row.id,
        unread: row.read_at === null,
        createdAt: row.created_at,
        ...describeNotification({
          kind: row.kind,
          requestId: row.request_id,
          place: placeOf(row.requests),
        }),
      }));
    },
  });

// --- Admin ------------------------------------------------------------------

export const adminStatsQuery = queryOptions({
  queryKey: ["admin", "stats"],
  ...LIVE,
  queryFn: async () => {
    const now = new Date().toISOString();
    const head = { count: "exact", head: true } as const;
    const openRequests = () =>
      supabase.from("requests").select("id", head).eq("status", "open").gt("expires_at", now);
    const [pendingMasters, activeMasters, open, unanswered, complaints] = await Promise.all([
      countRows(supabase.from("master_profiles").select("user_id", head).eq("status", "pending")),
      countRows(supabase.from("master_profiles").select("user_id", head).eq("status", "approved")),
      countRows(openRequests()),
      countRows(openRequests().eq("response_count", 0)),
      countRows(supabase.from("complaints").select("id", head).eq("status", "pending")),
    ]);
    return { pendingMasters, activeMasters, open, unanswered, complaints };
  },
});

export interface PendingMaster extends Master {
  imagePaths: string[];
}

export const pendingMastersQuery = queryOptions({
  queryKey: ["admin", "pending-masters"],
  queryFn: async (): Promise<PendingMaster[]> => {
    const rows = await unwrap(
      supabase
        .from("master_profiles")
        .select(`${MASTER_COLUMNS}, master_work_images(path)`)
        .eq("status", "pending")
        .order("created_at"),
    );
    return rows.map((row) => ({
      ...toMaster(row, new Map()),
      imagePaths: row.master_work_images.map((image) => image.path),
    }));
  },
});

export const adminRequestsQuery = queryOptions({
  queryKey: ["admin", "requests"],
  queryFn: async () => {
    const rows = await unwrap(
      supabase
        .from("requests")
        .select(
          "id, description, status, response_count, created_at, expires_at, areas(name), districts(name)",
        )
        .order("created_at", { ascending: false })
        .limit(500),
    );
    return rows.map((row) => {
      const status = currentStatus(row.status, row.expires_at);
      return {
        id: row.id,
        title: requestTitle(row.description),
        place: placeOf(row),
        createdAt: row.created_at,
        responseCount: row.response_count,
        status,
        unanswered: status === "open" && row.response_count === 0,
      };
    });
  },
});

export const complaintsQuery = queryOptions({
  queryKey: ["admin", "complaints"],
  queryFn: async () => {
    const rows = await unwrap(
      supabase
        .from("complaints")
        .select(
          "id, reason, note, status, created_at, reviews(rating, body, author_label), master_profiles(profiles(full_name))",
        )
        .order("created_at", { ascending: false })
        .limit(200),
    );
    return rows
      .map((row) => ({
        id: row.id,
        reason: row.reason,
        note: row.note,
        status: row.status,
        rating: row.reviews.rating,
        text: row.reviews.body,
        author: row.reviews.author_label,
        masterName: row.master_profiles.profiles?.full_name ?? "Usta",
      }))
      .sort((a, b) => Number(b.status === "pending") - Number(a.status === "pending"));
  },
});

export interface DirectoryRow extends NamedItem {
  is_active: boolean;
  masterCount: number;
}

export const adminDirectoryQuery = (kind: "areas" | "districts") =>
  queryOptions({
    queryKey: ["admin", "directory", kind],
    queryFn: async (): Promise<DirectoryRow[]> => {
      const rows =
        kind === "areas"
          ? (
              await unwrap(
                supabase
                  .from("areas")
                  .select("id, name, is_active, master_areas(count)")
                  .order("id"),
              )
            ).map(({ master_areas, ...row }) => ({ ...row, counts: master_areas }))
          : (
              await unwrap(
                supabase
                  .from("districts")
                  .select("id, name, is_active, master_districts(count)")
                  .order("id"),
              )
            ).map(({ master_districts, ...row }) => ({ ...row, counts: master_districts }));
      return rows.map(({ counts, ...row }) => ({ ...row, masterCount: counts[0]?.count ?? 0 }));
    },
  });

export const adminsQuery = queryOptions({
  queryKey: ["admin", "admins"],
  queryFn: () => unwrap(supabase.rpc("list_admins")),
});
