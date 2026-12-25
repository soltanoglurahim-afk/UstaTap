import { useQuery } from "@tanstack/react-query";
import { Pencil } from "lucide-react";
import { useState } from "react";

import { ActionButton } from "@/components/action-button";
import { AppDialog } from "@/components/app-dialog";
import { QueryView } from "@/components/list-loading";
import { useAction } from "@/components/toast-context";
import { adminDirectoryQuery, unwrap, type DirectoryRow } from "@/lib/queries";
import { validateDirectoryName } from "@/lib/request-rules";
import { supabase } from "@/lib/supabase";
import type { DirectoryKind } from "@/lib/usta-data";
import { cn } from "@/lib/utils";

const TEXT = {
  areas: { item: "sahə", placeholder: "Yeni sahənin adı", list: "Sahələrin", edit: "Sahəni" },
  districts: {
    item: "rayon",
    placeholder: "Yeni rayonun adı",
    list: "Rayonların",
    edit: "Rayonu",
  },
} as const;

export function AdminDirectory({ kind, search }: { kind: DirectoryKind; search: string }) {
  const query = useQuery(adminDirectoryQuery(kind));
  const { busy, run } = useAction();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<DirectoryRow | null>(null);
  const [editedName, setEditedName] = useState("");
  const [editError, setEditError] = useState<string | null>(null);
  const text = TEXT[kind];

  const namesExcept = (id?: number) =>
    (query.data ?? []).filter((item) => item.id !== id).map((item) => item.name);

  const update = (id: number, values: { name?: string; is_active?: boolean }) =>
    run(() => unwrap(supabase.from(kind).update(values).eq("id", id)));

  const add = async () => {
    const problem = validateDirectoryName(name, namesExcept());
    setError(problem);
    if (problem) return;
    const done = await run(
      () => unwrap(supabase.from(kind).insert({ name: name.trim() })),
      kind === "areas" ? "Sahə əlavə edildi" : "Rayon əlavə edildi",
    );
    if (done) setName("");
  };

  const saveName = async () => {
    if (!editing) return;
    const problem = validateDirectoryName(editedName, namesExcept(editing.id));
    setEditError(problem);
    if (problem) return;
    if (await update(editing.id, { name: editedName.trim() })) setEditing(null);
  };

  return (
    <>
      <section
        className="rounded-2xl border border-border bg-surface p-4 shadow-card sm:p-5"
        aria-label={`Yeni ${text.item} əlavə et`}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="flex-1">
            <label htmlFor={`new-${kind}`} className="sr-only">
              {text.placeholder}
            </label>
            <input
              id={`new-${kind}`}
              className="field-control"
              maxLength={60}
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                setError(null);
              }}
              placeholder={text.placeholder}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? `new-${kind}-error` : undefined}
            />
          </div>
          <ActionButton onClick={() => void add()} disabled={busy}>
            Əlavə et
          </ActionButton>
        </div>
        {error ? (
          <p id={`new-${kind}-error`} className="mt-2 text-sm font-medium text-error" role="alert">
            {error}
          </p>
        ) : null}
        <p className="mt-3 text-xs text-muted-foreground">
          Deaktiv {text.item} yeni müraciətlərdə görünmür.
        </p>
      </section>

      <section className="mt-4" aria-label={`${text.list} siyahısı`}>
        <QueryView query={query}>
          {(rows) => {
            const visible = rows.filter((item) =>
              item.name.toLocaleLowerCase("az").includes(search.trim().toLocaleLowerCase("az")),
            );
            return (
              <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-card">
                {visible.map((item) => (
                  <div
                    key={item.id}
                    className={cn(
                      "flex min-h-16 items-center gap-3 border-b border-border px-4 py-3 last:border-b-0",
                      !item.is_active && "opacity-60",
                    )}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{item.name}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {item.masterCount} usta
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={item.is_active}
                      aria-label={`${item.name} aktivdir`}
                      disabled={busy}
                      onClick={() => void update(item.id, { is_active: !item.is_active })}
                      className={cn(
                        "relative h-7 w-12 shrink-0 rounded-full border transition-colors",
                        item.is_active
                          ? "border-primary bg-primary"
                          : "border-border bg-disabled-bg",
                      )}
                    >
                      <span
                        className={cn(
                          "absolute top-0.5 size-5 rounded-full bg-surface transition-transform",
                          item.is_active ? "left-[25px]" : "left-0.5",
                        )}
                        aria-hidden="true"
                      />
                    </button>
                    <button
                      type="button"
                      className="grid size-11 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-primary-tint"
                      aria-label={`${item.name} adını redaktə et`}
                      onClick={() => {
                        setEditing(item);
                        setEditedName(item.name);
                        setEditError(null);
                      }}
                    >
                      <Pencil className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
                {visible.length === 0 ? (
                  <p className="p-8 text-center text-sm text-muted-foreground">
                    Axtarışa uyğun nəticə tapılmadı.
                  </p>
                ) : null}
              </div>
            );
          }}
        </QueryView>
      </section>

      <AppDialog
        open={editing !== null}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
        }}
        title={`${text.edit} redaktə et`}
        description="Yeni adı yazın və dəyişikliyi saxlayın."
        footer={
          <>
            <ActionButton variant="secondary" onClick={() => setEditing(null)}>
              Ləğv et
            </ActionButton>
            <ActionButton disabled={busy} onClick={() => void saveName()}>
              Saxla
            </ActionButton>
          </>
        }
      >
        <label htmlFor="edit-directory-name" className="mt-5 block text-sm font-medium">
          Ad
        </label>
        <input
          id="edit-directory-name"
          className="field-control mt-2"
          maxLength={60}
          value={editedName}
          onChange={(event) => {
            setEditedName(event.target.value);
            setEditError(null);
          }}
        />
        {editError ? (
          <p className="mt-2 text-sm font-medium text-error" role="alert">
            {editError}
          </p>
        ) : null}
      </AppDialog>
    </>
  );
}
