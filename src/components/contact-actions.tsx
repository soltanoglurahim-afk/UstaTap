import { useQuery } from "@tanstack/react-query";
import { MessageCircle, Phone } from "lucide-react";

import { ActionButton } from "@/components/action-button";
import { contactQuery } from "@/lib/queries";
import { formatPhone } from "@/lib/usta-data";

/** The other side's name, phone and buttons to reach them. */
export function ContactActions({ requestId }: { requestId: string }) {
  const { data: contact, isPending } = useQuery(contactQuery(requestId));
  if (isPending) return <p className="text-center text-sm text-muted-foreground">Yüklənir...</p>;
  if (!contact?.phone) {
    return <p className="text-center text-sm text-muted-foreground">Əlaqə nömrəsi tapılmadı.</p>;
  }
  return (
    <div>
      <p className="mb-3 text-center text-sm font-semibold">
        {contact.full_name} · {formatPhone(contact.phone)}
      </p>
      <div className="grid grid-cols-2 gap-2.5">
        <ActionButton variant="secondary" asChild className="px-2">
          <a
            href={`https://wa.me/${contact.phone.replace(/\D/g, "")}`}
            target="_blank"
            rel="noreferrer"
          >
            <MessageCircle aria-hidden="true" /> WhatsApp
          </a>
        </ActionButton>
        <ActionButton variant="secondary" asChild className="px-2">
          <a href={`tel:${contact.phone}`}>
            <Phone aria-hidden="true" /> Zəng et
          </a>
        </ActionButton>
      </div>
    </div>
  );
}
