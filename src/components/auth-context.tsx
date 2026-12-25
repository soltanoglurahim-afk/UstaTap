import { queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouterState } from "@tanstack/react-router";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { normalizePhone, type AdminUser, type AppRole, type AppUser } from "@/lib/auth-data";
import { errorMessage } from "@/lib/errors";
import { unwrap } from "@/lib/queries";
import { supabase } from "@/lib/supabase";
import { formatPhone } from "@/lib/usta-data";

export interface RegistrationInput {
  role: "sakin" | "usta";
  name: string;
  email: string;
  password: string;
  phone: string;
  districtId: number;
}

/** null means it worked; otherwise the reason to show. */
type AuthError = string | null;

interface AuthContextValue {
  /** False until we know whether someone is signed in and with which roles. */
  hydrated: boolean;
  role: AppRole;
  /** Set for residents and masters. One account can also be an admin. */
  user: AppUser | null;
  admin: AdminUser | null;
  /** Set as soon as someone is signed in, even when the account has no role. */
  email: string | null;
  signIn: (email: string, password: string) => Promise<AuthError>;
  signUp: (
    input: RegistrationInput,
  ) => Promise<{ error: string } | { error: null; needsConfirmation: boolean }>;
  signOut: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<AuthError>;
  setNewPassword: (password: string) => Promise<AuthError>;
  changePassword: (currentPassword: string, password: string) => Promise<AuthError>;
  changePhone: (phone: string) => Promise<AuthError>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const accountQuery = (userId: string) =>
  queryOptions({
    queryKey: ["account", userId],
    staleTime: 60_000,
    queryFn: async () => {
      const [roles, profile] = await Promise.all([
        unwrap(supabase.from("user_roles").select("role").eq("user_id", userId)),
        unwrap(
          supabase
            .from("profiles")
            .select(
              "full_name, district_id, districts(name), private_details(phone), master_profiles(status)",
            )
            .eq("id", userId)
            .maybeSingle(),
        ),
      ]);
      return { roles: roles.map((item) => item.role), profile };
    },
  });

async function failure(request: Promise<{ error: unknown }>): Promise<AuthError> {
  const { error } = await request;
  return error ? errorMessage(error) : null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const queryClient = useQueryClient();
  // undefined: not known yet.
  const [session, setSession] = useState<{ id: string; email: string } | null | undefined>();

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, next) => {
      setSession((current) => {
        if (!next) return null;
        const email = next.user.email ?? "";
        return current?.id === next.user.id && current.email === email
          ? current
          : { id: next.user.id, email };
      });
      if (event === "SIGNED_OUT") {
        queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== "directory" });
      }
    });
    return () => data.subscription.unsubscribe();
  }, [queryClient]);

  const account = useQuery({ ...accountQuery(session?.id ?? ""), enabled: Boolean(session) });

  const value = useMemo<AuthContextValue>(() => {
    const roles = (session && account.data?.roles) || [];
    const profile = session ? account.data?.profile : null;
    const userRole = roles.includes("usta") ? "usta" : roles.includes("sakin") ? "sakin" : null;
    const user: AppUser | null =
      session && profile && userRole
        ? {
            id: session.id,
            role: userRole,
            name: profile.full_name,
            phone: formatPhone(profile.private_details?.phone ?? ""),
            districtId: profile.district_id,
            district: profile.districts?.name ?? "",
            masterStatus: profile.master_profiles?.status ?? null,
          }
        : null;
    const isSuper = roles.includes("super_admin");
    const admin: AdminUser | null =
      session && (isSuper || roles.includes("admin"))
        ? { id: session.id, email: session.email, isSuper }
        : null;
    const role: AppRole = pathname.startsWith("/admin")
      ? admin
        ? "admin"
        : "guest"
      : (user?.role ?? (admin ? "admin" : "guest"));

    return {
      hydrated: session === null || (session !== undefined && !account.isPending),
      role,
      user,
      admin,
      email: session?.email ?? null,
      signIn: (email, password) =>
        failure(supabase.auth.signInWithPassword({ email: email.trim(), password })),
      signUp: async (input) => {
        const { data, error } = await supabase.auth.signUp({
          email: input.email.trim(),
          password: input.password,
          options: {
            emailRedirectTo: `${window.location.origin}/giris`,
            // The database trigger reads these; it accepts no role other than these two.
            data: {
              role: input.role,
              full_name: input.name.trim(),
              phone: normalizePhone(input.phone),
              district_id: input.districtId,
            },
          },
        });
        if (error) return { error: errorMessage(error) };
        // For an address that is already registered Supabase answers with an empty identity list.
        if (data.user?.identities?.length === 0) {
          return { error: errorMessage({ code: "user_already_exists" }) };
        }
        return { error: null, needsConfirmation: !data.session };
      },
      signOut: async () => {
        await supabase.auth.signOut({ scope: "local" });
      },
      sendPasswordReset: (email) =>
        failure(
          supabase.auth.resetPasswordForEmail(email.trim(), {
            redirectTo: `${window.location.origin}/sifre-berpa`,
          }),
        ),
      setNewPassword: (password) => failure(supabase.auth.updateUser({ password })),
      changePassword: async (currentPassword, password) => {
        const { error } = await supabase.auth.signInWithPassword({
          email: session?.email ?? "",
          password: currentPassword,
        });
        if (error) {
          return error.code === "invalid_credentials"
            ? "Köhnə şifrə səhvdir."
            : errorMessage(error);
        }
        return failure(supabase.auth.updateUser({ password }));
      },
      changePhone: async (phone) => {
        const { error } = await supabase
          .from("private_details")
          .update({ phone: normalizePhone(phone) })
          .eq("user_id", session?.id ?? "");
        if (error) return errorMessage(error);
        await queryClient.invalidateQueries({ queryKey: ["account"] });
        return null;
      },
    };
  }, [account.data, account.isPending, pathname, queryClient, session]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
