import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";

import { useAuth } from "@/components/auth-context";
import { useAction } from "@/components/toast-context";
import { createRequest } from "@/lib/actions";
import { clearDraft, readDraft, saveDraft } from "@/lib/auth-data";
import { validateRequest, type RequestErrors } from "@/lib/request-rules";
import type { Area, NamedItem, RequestForm } from "@/lib/usta-data";

/** State and sending of the request form, shared by the desktop and the mobile layout. */
export function useRequestForm({
  areas,
  districts,
  areaName,
}: {
  areas: Area[];
  districts: NamedItem[];
  areaName: string | undefined;
}) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { busy, run } = useAction();
  const [draft] = useState(readDraft);
  const [form, setForm] = useState<RequestForm>(() => {
    const known = (items: NamedItem[], id: number | null | undefined) =>
      items.find((item) => item.id === id)?.id ?? null;
    return {
      areaId: areas.find((area) => area.name === areaName)?.id ?? known(areas, draft?.areaId),
      districtId: known(districts, draft?.districtId ?? user?.districtId),
      description: draft?.description ?? "",
      images: draft?.images ?? [],
      timing: draft?.timing ?? "Bu həftə",
      phone: draft?.phone ?? user?.phone ?? "",
    };
  });
  const [errors, setErrors] = useState<RequestErrors>({});

  const update = (values: Partial<RequestForm>) => {
    const next = { ...form, ...values };
    setForm(next);
    // Once a problem is on screen, take it away as soon as it is fixed.
    const remaining = validateRequest(next);
    setErrors((current) => ({
      ...(current.area && remaining.area ? { area: remaining.area } : {}),
      ...(current.district && remaining.district ? { district: remaining.district } : {}),
      ...(current.description && remaining.description
        ? { description: remaining.description }
        : {}),
      ...(current.phone && remaining.phone ? { phone: remaining.phone } : {}),
    }));
  };

  const submit = async () => {
    const nextErrors = validateRequest(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    if (!user) {
      saveDraft(form);
      void navigate({ to: "/giris", search: { muraciet: "1" } });
      return;
    }
    let requestId: string | undefined;
    const sent = await run(async () => {
      requestId = await createRequest(user.id, form);
    }, "Müraciətiniz göndərildi. Usta cavabları burada görünəcək.");
    if (!sent) return;
    clearDraft();
    void navigate({ to: "/muracietlerim", search: { id: requestId } });
  };

  return {
    form,
    errors,
    setErrors,
    update,
    submit,
    busy,
    areas,
    districts,
    fromDraft: draft !== null && user !== null,
  };
}

export type RequestFormState = ReturnType<typeof useRequestForm>;
