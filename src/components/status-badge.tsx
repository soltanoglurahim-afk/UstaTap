import { cn } from "@/lib/utils";
import type { RequestStatus } from "@/lib/usta-data";

const STATUS_CONTENT: Record<RequestStatus, { label: string; className: string }> = {
  open: { label: "Açıq", className: "border-primary-tint bg-primary-tint text-primary-hover" },
  selected: {
    label: "Usta seçildi",
    className: "border-urgent-border bg-accent-tint text-accent-ink",
  },
  completed: {
    label: "Tamamlandı",
    className: "border-success-border bg-success-tint text-success-ink",
  },
  cancelled: {
    label: "Ləğv edildi",
    className: "border-disabled-bg bg-disabled-bg text-disabled-text",
  },
  expired: {
    label: "Vaxtı bitib",
    className: "border-disabled-bg bg-disabled-bg text-disabled-text",
  },
};

export function StatusBadge({ status, className }: { status: RequestStatus; className?: string }) {
  const content = STATUS_CONTENT[status];
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold",
        content.className,
        className,
      )}
    >
      {content.label}
    </span>
  );
}
