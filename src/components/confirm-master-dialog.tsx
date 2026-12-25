import { useNavigate } from "@tanstack/react-router";

import { ActionButton } from "@/components/action-button";
import { AppDialog } from "@/components/app-dialog";
import { useAction } from "@/components/toast-context";
import { unwrap } from "@/lib/queries";
import { supabase } from "@/lib/supabase";
import type { Offer } from "@/lib/usta-data";

interface ConfirmMasterDialogProps {
  offer: Offer | null;
  onClose: () => void;
}

export function ConfirmMasterDialog({ offer, onClose }: ConfirmMasterDialogProps) {
  const navigate = useNavigate();
  const { busy, run } = useAction();

  if (!offer) return null;

  const confirm = async () => {
    const done = await run(() =>
      unwrap(supabase.rpc("select_master", { p_response_id: offer.id })),
    );
    onClose();
    if (done) void navigate({ to: "/secildi/$id", params: { id: offer.requestId } });
  };

  return (
    <AppDialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={`Usta seçirsiniz: ${offer.master.name}`}
      description="Nömrəniz yalnız bu ustaya göstəriləcək və müraciət digər ustalar üçün bağlanacaq."
      footer={
        <>
          <ActionButton variant="secondary" onClick={onClose}>
            Ləğv et
          </ActionButton>
          <ActionButton onClick={() => void confirm()} disabled={busy}>
            Bəli, seç
          </ActionButton>
        </>
      }
    />
  );
}
