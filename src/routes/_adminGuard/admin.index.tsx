import { useQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";

import { ActionButton } from "@/components/action-button";
import { AdminDashboard } from "@/components/admin-dashboard";
import { AppDialog } from "@/components/app-dialog";
import { AppDrawer } from "@/components/app-drawer";
import { ImageTiles } from "@/components/images";
import { QueryView } from "@/components/list-loading";
import { useAction } from "@/components/toast-context";
import { workImageUrl } from "@/lib/actions";
import { getInitials } from "@/lib/auth-data";
import { pendingMastersQuery, unwrap, type PendingMaster } from "@/lib/queries";
import { supabase } from "@/lib/supabase";
import { formatDate } from "@/lib/usta-data";

export const Route = createFileRoute("/_adminGuard/admin/")({
  validateSearch: z.object({ q: z.string().default("").catch("") }),
  head: () => ({
    meta: [
      { title: "Gözləyən ustalar — admin | Usta Tap" },
      {
        name: "description",
        content: "Yeni usta qeydiyyatlarını nəzərdən keçirin, təsdiqləyin və ya rədd edin.",
      },
      { property: "og:title", content: "Gözləyən ustalar — admin | Usta Tap" },
      { property: "og:description", content: "Yeni usta qeydiyyatlarını idarə edin." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PendingMastersPage,
});

function PendingMastersPage() {
  const { q } = Route.useSearch();
  const navigate = useNavigate({ from: "/admin/" });
  const query = useQuery(pendingMastersQuery);
  const { busy, run } = useAction();
  const [drawerMaster, setDrawerMaster] = useState<PendingMaster | null>(null);
  const [rejectMaster, setRejectMaster] = useState<PendingMaster | null>(null);
  const [reason, setReason] = useState("Sahə uyğun deyil");
  const [note, setNote] = useState("");
  const normalizedQuery = q.trim().toLocaleLowerCase("az");
  const masters = (query.data ?? []).filter((master) =>
    `${master.name} ${areasAndDistricts(master)}`.toLocaleLowerCase("az").includes(normalizedQuery),
  );

  const approve = async (master: PendingMaster) => {
    await run(
      () => unwrap(supabase.rpc("decide_master", { p_master_id: master.id, p_status: "approved" })),
      "Usta təsdiqləndi",
    );
    setDrawerMaster(null);
  };
  const reject = async () => {
    if (!rejectMaster) return;
    await run(
      () =>
        unwrap(
          supabase.rpc("decide_master", {
            p_master_id: rejectMaster.id,
            p_status: "rejected",
            p_reason: reason,
            p_note: note.trim(),
          }),
        ),
      "Usta qeydiyyatı rədd edildi",
    );
    setRejectMaster(null);
    setNote("");
  };
  return (
    <AdminDashboard
      title="Gözləyən ustalar"
      searchValue={q}
      onSearchChange={(value) => void navigate({ search: { q: value } })}
    >
      {query.data ? null : <QueryView query={query}>{() => null}</QueryView>}
      <section
        className="hidden overflow-hidden rounded-xl border border-border bg-surface shadow-card md:block"
        aria-label="Gözləyən ustaların cədvəli"
      >
        <table className="w-full border-collapse text-left">
          <thead className="bg-background">
            <tr className="text-xs uppercase tracking-wide text-muted-foreground">
              <th className="px-4 py-3 font-semibold">Usta</th>
              <th className="px-4 py-3 font-semibold">Sahələr · Rayon</th>
              <th className="px-4 py-3 font-semibold">Qeydiyyat</th>
              <th className="px-4 py-3 text-right font-semibold">Qərar</th>
            </tr>
          </thead>
          <tbody>
            {masters.map((master) => {
              return (
                <tr
                  key={master.id}
                  onClick={() => setDrawerMaster(master)}
                  className="cursor-pointer border-t border-border transition-colors hover:bg-primary-tint/40"
                >
                  <td className="px-4 py-4">
                    <button
                      type="button"
                      className="flex min-h-11 items-center gap-3 text-left"
                      onClick={(event) => {
                        event.stopPropagation();
                        setDrawerMaster(master);
                      }}
                    >
                      <span
                        className="grid size-10 place-items-center rounded-full bg-primary-tint text-sm font-bold text-primary-hover"
                        aria-hidden="true"
                      >
                        {getInitials(master.name)}
                      </span>
                      <span>
                        <span className="block text-sm font-semibold">{master.name}</span>
                        <span className="mt-0.5 block text-xs text-muted-foreground">
                          {master.imagePaths.length} iş şəkli
                        </span>
                      </span>
                    </button>
                  </td>
                  <td className="px-4 py-4 text-sm">{areasAndDistricts(master)}</td>
                  <td className="px-4 py-4 text-sm text-muted-foreground">
                    {formatDate(master.createdAt)}
                  </td>
                  <td className="px-4 py-3" onClick={(event) => event.stopPropagation()}>
                    <DecisionCell
                      canApprove={!busy && master.areas.length > 0}
                      onApprove={() => void approve(master)}
                      onReject={() => setRejectMaster(master)}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {masters.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted-foreground">Gözləyən usta yoxdur.</p>
        ) : null}
      </section>

      <section className="space-y-3 md:hidden" aria-label="Gözləyən ustaların kartları">
        {masters.map((master) => {
          return (
            <article
              key={master.id}
              className="rounded-2xl border border-border bg-surface p-4 shadow-card"
            >
              <button
                type="button"
                className="flex min-h-11 w-full items-center gap-3 text-left"
                onClick={() => setDrawerMaster(master)}
              >
                <span
                  className="grid size-11 place-items-center rounded-full bg-primary-tint text-sm font-bold text-primary-hover"
                  aria-hidden="true"
                >
                  {getInitials(master.name)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-heading text-lg font-semibold">{master.name}</span>
                  <span className="block text-xs text-muted-foreground">
                    {master.imagePaths.length} iş şəkli · {formatDate(master.createdAt)}
                  </span>
                </span>
              </button>
              <p className="mt-3 text-sm text-muted-foreground">{areasAndDistricts(master)}</p>
              <DecisionCell
                canApprove={!busy && master.areas.length > 0}
                onApprove={() => void approve(master)}
                onReject={() => setRejectMaster(master)}
              />
            </article>
          );
        })}
        {masters.length === 0 ? (
          <p className="rounded-xl bg-surface p-8 text-center text-sm text-muted-foreground">
            Gözləyən usta yoxdur.
          </p>
        ) : null}
      </section>

      <AppDrawer
        open={drawerMaster !== null}
        onOpenChange={(open) => {
          if (!open) setDrawerMaster(null);
        }}
        title={drawerMaster?.name ?? "Usta profili"}
        description="Qeydiyyat məlumatlarını və iş nümunələrini nəzərdən keçirin."
      >
        {drawerMaster ? (
          <div>
            <div
              className="grid size-16 place-items-center rounded-full bg-primary-tint font-heading text-xl font-bold text-primary-hover"
              aria-hidden="true"
            >
              {getInitials(drawerMaster.name)}
            </div>
            <h3 className="section-label mt-6">Sahələr</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {drawerMaster.areas.map((item) => (
                <span
                  key={item.id}
                  className="rounded-full bg-primary-tint px-3 py-1.5 text-sm text-primary-hover"
                >
                  {item.name}
                </span>
              ))}
            </div>
            <h3 className="section-label mt-6">Rayonlar</h3>
            <p className="mt-2 text-sm">
              {drawerMaster.districts.map((item) => item.name).join(", ")}
            </p>
            {drawerMaster.bio ? (
              <>
                <h3 className="section-label mt-6">Haqqında</h3>
                <p className="mt-2 break-words text-sm leading-6">{drawerMaster.bio}</p>
              </>
            ) : null}
            <h3 className="section-label mt-6">İş şəkilləri</h3>
            {drawerMaster.imagePaths.length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">Şəkil yoxdur.</p>
            ) : null}
            <ImageTiles
              images={drawerMaster.imagePaths.map((path) => ({
                key: path,
                url: workImageUrl(path),
              }))}
              className="mt-3 grid-cols-3 sm:grid-cols-3"
            />
            {drawerMaster.areas.length > 0 ? (
              <ActionButton
                fullWidth
                className="mt-6"
                disabled={busy}
                onClick={() => void approve(drawerMaster)}
              >
                Təsdiqlə
              </ActionButton>
            ) : null}
          </div>
        ) : null}
      </AppDrawer>

      <AppDialog
        open={rejectMaster !== null}
        onOpenChange={(open) => {
          if (!open) setRejectMaster(null);
        }}
        title="Qeydiyyatı rədd et"
        description={`${rejectMaster?.name ?? "Usta"} üçün səbəbi seçin və qeyd əlavə edin.`}
        footer={
          <>
            <ActionButton variant="secondary" onClick={() => setRejectMaster(null)}>
              Geri qayıt
            </ActionButton>
            <ActionButton onClick={() => void reject()} disabled={busy}>
              Rədd et
            </ActionButton>
          </>
        }
      >
        <fieldset className="mt-5 space-y-2">
          <legend className="text-sm font-medium">Rədd etmə səbəbi</legend>
          {["Sahə uyğun deyil", "Şəkillər yetərsizdir", "Digər"].map((item) => (
            <label
              key={item}
              className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-border px-3 text-sm"
            >
              <input
                type="radio"
                name="reject-reason"
                checked={reason === item}
                onChange={() => setReason(item)}
                className="size-4 accent-primary"
              />
              {item}
            </label>
          ))}
        </fieldset>
        <label htmlFor="reject-note" className="mt-4 block text-sm font-medium">
          Qeyd
        </label>
        <textarea
          id="reject-note"
          maxLength={500}
          className="field-control mt-2"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="Usta üçün qısa izah"
        />
      </AppDialog>
    </AdminDashboard>
  );
}

function areasAndDistricts(master: PendingMaster): string {
  if (master.areas.length === 0) return "Profil hələ doldurulmayıb";
  return [master.areas, master.districts]
    .map((items) => items.map((item) => item.name).join(", "))
    .join(" · ");
}

function DecisionCell({
  canApprove,
  onApprove,
  onReject,
}: {
  canApprove: boolean;
  onApprove: () => void;
  onReject: () => void;
}) {
  return (
    <div className="mt-3 flex justify-end gap-2 md:mt-0">
      <ActionButton className="min-h-9 px-3 text-xs" onClick={onApprove} disabled={!canApprove}>
        Təsdiqlə
      </ActionButton>
      <ActionButton variant="secondary" className="min-h-9 px-3 text-xs" onClick={onReject}>
        Rədd et
      </ActionButton>
    </div>
  );
}
