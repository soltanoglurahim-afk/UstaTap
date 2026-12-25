import { cn } from "@/lib/utils";

interface BrandLogoProps {
  className?: string;
  inverse?: boolean;
}

export function BrandLogo({ className, inverse = false }: BrandLogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        className={cn(
          "grid size-8 shrink-0 place-items-center rounded-[9px]",
          inverse ? "bg-surface text-primary" : "bg-primary text-primary-foreground",
        )}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 24 24"
          className="size-[19px]"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 11.5 12 5l8 6.5" />
          <path d="M6.5 10v9h11v-9" />
          <path d="m9.5 14.5 2 2 3.5-4" />
        </svg>
      </span>
      <span
        className={cn(
          "font-heading text-[22px] font-bold tracking-[-0.02em]",
          inverse ? "text-primary-foreground" : "text-foreground",
        )}
      >
        Usta <span className={inverse ? "text-primary-foreground" : "text-primary"}>Tap</span>
        <span
          className="ml-0.5 inline-block size-[7px] -translate-y-2 rounded-full bg-accent"
          aria-hidden="true"
        />
      </span>
    </span>
  );
}
