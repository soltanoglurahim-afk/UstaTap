import { useQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { ShieldCheck, UserPlus } from "lucide-react";
import { z } from "zod";

import { ActionButton } from "@/components/action-button";
import { AdminDashboard } from "@/components/admin-dashboard";
import { useAuth } from "@/components/auth-context";
import { FormField } from "@/components/form-field";
import { QueryView } from "@/components/list-loading";
import { useAction } from "@/components/toast-context";
import { adminsQuery, unwrap } from "@/lib/queries";
import { isValidEmail } from "@/lib/request-rules";
import { supabase } from "@/lib/supabase";
import { formatDate } from "@/lib/usta-data";

export const Route = createFileRoute("/_adminGuard/admin/adminler")({
  validateSearch: z.object({ q: z.string().default("").catch("") }),
  head: () => ({
    meta: [
      { title: "Adminlər | Usta Tap" },
      { name: "description", content: "Admin rolunu verin və götürün." },
      { name: "robots", content: "noindex,nofollow" },
      { property: "og:title", content: "Adminlər | Usta Tap" },
      { property: "og:description", content: "Admin hesablarının idarə edilməsi." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminsPage,
});

function AdminsPage() {
  const { q } = Route.useSearch();
  const navigate = useNavigate({ from: "/admin/adminler" });
  const { admin } = useAuth();
  const query = useQuery(adminsQuery);
  const { busy, run } = useAction();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isValidEmail(email)) {
      setError("E-poçt ünvanını tam yazın.");
      return;
    }
    const added = await run(
      () => unwrap(supabase.rpc("grant_admin", { p_email: email })),
      "Yeni admin əlavə edildi",
    );
    if (added) setEmail("");
  };

  return (
    <AdminDashboard
      title="Adminlər"
      searchValue={q}
      onSearchChange={(value) => void navigate({ search: { q: value } })}
    >
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <section className="space-y-3" aria-label="Admin hesabları">
          <QueryView query={query}>
            {(admins) =>
              admins
                .filter((item) => item.email.toLowerCase().includes(q.trim().toLowerCase()))
                .map((item) => (
                  <article
                    key={`${item.user_id}-${item.role}`}
                    className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-5 shadow-card sm:flex-row sm:items-center"
                  >
                    <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary-tint text-primary">
                      <ShieldCheck className="size-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h2 className="truncate font-heading text-lg font-semibold">
                        {item.email}
                        {item.user_id === admin?.id ? " (siz)" : ""}
                      </h2>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {item.role === "super_admin" ? "Super admin" : "Admin"} ·{" "}
                        {formatDate(item.created_at)}
                      </p>
                    </div>
                    {admin?.isSuper && item.role === "admin" ? (
                      <ActionButton
                        variant="secondary"
                        disabled={busy}
                        onClick={() =>
                          void run(
                            () => unwrap(supabase.rpc("revoke_admin", { p_user_id: item.user_id })),
                            "Admin rolu götürüldü",
                          )
                        }
                      >
                        Rolu götür
                      </ActionButton>
                    ) : null}
                  </article>
                ))
            }
          </QueryView>
        </section>
        {admin?.isSuper ? (
          <form
            onSubmit={(event) => void submit(event)}
            noValidate
            className="rounded-2xl border border-border bg-surface p-5 shadow-card"
          >
            <UserPlus className="size-7 text-primary" aria-hidden="true" />
            <h2 className="mt-3 font-heading text-xl font-semibold">Yeni admin</h2>
            <div className="mt-5 space-y-5">
              <FormField
                id="new-admin-email"
                label="E-poçt"
                help="Bu şəxs əvvəlcə saytda qeydiyyatdan keçib e-poçtunu təsdiqləməlidir."
                error={error ?? undefined}
              >
                <input
                  id="new-admin-email"
                  type="email"
                  className="field-control"
                  autoComplete="off"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setError(null);
                  }}
                />
              </FormField>
              <ActionButton type="submit" fullWidth disabled={busy}>
                Admin et
              </ActionButton>
            </div>
          </form>
        ) : null}
      </div>
    </AdminDashboard>
  );
}
