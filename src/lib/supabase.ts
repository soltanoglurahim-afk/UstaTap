import { createClient } from "@supabase/supabase-js";

import type { Database } from "@/lib/database.types";

const url = import.meta.env["VITE_SUPABASE_URL"] as string | undefined;
const key = import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] as string | undefined;

if (!url || !key) {
  throw new Error(
    "VITE_SUPABASE_URL və VITE_SUPABASE_PUBLISHABLE_KEY tapılmadı. .env.example faylına baxın.",
  );
}

// Links in Supabase e-mails return with their result in the address. The client removes it once it
// has read it, so remember it first.
const isBrowser = typeof window !== "undefined";
const linkParams = new URLSearchParams(isBrowser ? window.location.hash.slice(1) : "");
export const arrivedFromRecoveryLink = linkParams.get("type") === "recovery";
export const emailLinkFailed = linkParams.has("error_code");

// The session lives in the browser, so the server renders pages as a signed-out visitor.
export const supabase = createClient<Database>(url, key, {
  auth: { persistSession: isBrowser, autoRefreshToken: isBrowser },
});
