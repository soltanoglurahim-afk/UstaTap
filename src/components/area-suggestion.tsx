import { Sparkles } from "lucide-react";
import { useState } from "react";

import { useAuth } from "@/components/auth-context";
import { suggestArea } from "@/lib/actions";
import type { NamedItem } from "@/lib/usta-data";

/** Offers an area that fits the description. The resident decides whether to use it. */
export function AreaSuggestion({
  description,
  areaId,
  onAccept,
}: {
  description: string;
  areaId: number | null;
  onAccept: (areaId: number) => void;
}) {
  const { user } = useAuth();
  const [busy, setBusy] = useState(false);
  const [suggestion, setSuggestion] = useState<NamedItem | null>(null);
  const [failed, setFailed] = useState(false);
  // The function counts calls per account, so it is only for people who are signed in.
  if (!user) return null;

  const ask = async () => {
    setBusy(true);
    setFailed(false);
    setSuggestion(null);
    try {
      setSuggestion(await suggestArea(description.trim()));
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-2" aria-live="polite">
      <button
        type="button"
        onClick={() => void ask()}
        disabled={busy || description.trim().length < 10}
        className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary-hover underline underline-offset-4 disabled:text-muted-foreground disabled:no-underline"
      >
        <Sparkles className="size-4" aria-hidden="true" />
        {busy ? "Sahə təyin olunur..." : "Sahəni təsvirə görə təyin et"}
      </button>
      {suggestion ? (
        <p className="flex flex-wrap items-center gap-x-3 rounded-xl bg-primary-tint px-4 py-1 text-sm text-primary-hover">
          <span>
            Uyğun sahə: <strong>{suggestion.name}</strong>
          </span>
          {suggestion.id === areaId ? (
            <span className="inline-flex min-h-11 items-center">Seçilib</span>
          ) : (
            <button
              type="button"
              onClick={() => onAccept(suggestion.id)}
              className="min-h-11 font-semibold underline underline-offset-4"
            >
              Bunu seç
            </button>
          )}
        </p>
      ) : null}
      {failed ? (
        <p className="text-sm text-muted-foreground">
          Sahəni təyin etmək alınmadı. Siyahıdan özünüz seçin.
        </p>
      ) : null}
    </div>
  );
}
