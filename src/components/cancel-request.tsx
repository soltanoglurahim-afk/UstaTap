import { useState } from "react";

import { ActionButton } from "@/components/action-button";
import { AppDialog } from "@/components/app-dialog";
import { useAction } from "@/components/toast-context";
import { unwrap } from "@/lib/queries";
import { supabase } from "@/lib/supabase";

export function CancelRequest({ requestId }: { requestId: string }) {
  const [open, setOpen] = useState(false);
  const { busy, run } = useAction();

  const cancel = async () => {
    await run(
      () => unwrap(supabase.rpc("cancel_request", { p_request_id: requestId })),
      "Müraciət ləğv edildi",
    );
    setOpen(false);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="min-h-11 text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
      >
        Müraciəti ləğv et
      </button>
      <AppDialog
        open={open}
        onOpenChange={setOpen}
        title="Müraciəti ləğv edirsiniz?"
        description="Müraciət bağlanacaq. Bu addımı sonra geri qaytara bilməyəcəksiniz."
        footer={
          <>
            <ActionButton variant="secondary" onClick={() => setOpen(false)}>
              Geri qayıt
            </ActionButton>
            <ActionButton onClick={() => void cancel()} disabled={busy}>
              Bəli, ləğv et
            </ActionButton>
          </>
        }
      />
    </>
  );
}
