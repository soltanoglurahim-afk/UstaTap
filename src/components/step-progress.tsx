import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface StepProgressProps {
  step: 1 | 2 | 3 | 4 | 5;
}

const STEPS = ["Müraciət", "Cavablar", "Profil", "Seçim", "Rəy"] as const;

export function StepProgress({ step }: StepProgressProps) {
  return (
    <nav
      className="rounded-2xl border border-border bg-surface px-3 py-4 shadow-card sm:px-6"
      aria-label={`Müraciətin irəliləyişi: addım ${step} / 5`}
    >
      <ol className="flex items-start">
        {STEPS.map((label, index) => {
          const number = index + 1;
          const complete = number < step;
          const current = number === step;
          return (
            <li key={label} className="flex min-w-0 flex-1 items-start last:flex-none">
              <div className="flex w-11 shrink-0 flex-col items-center gap-2 sm:w-20">
                <span
                  className={cn(
                    "grid size-9 place-items-center rounded-full border-2 text-sm font-semibold",
                    complete && "border-primary bg-primary text-primary-foreground",
                    current && "border-primary bg-surface text-primary",
                    !complete && !current && "border-border bg-surface text-muted-foreground",
                  )}
                  aria-current={current ? "step" : undefined}
                >
                  {complete ? <Check className="size-4" aria-hidden="true" /> : number}
                </span>
                <span
                  className={cn(
                    "text-center text-xs font-medium leading-4",
                    current ? "block text-primary-hover" : "hidden text-muted-foreground sm:block",
                  )}
                >
                  {label}
                </span>
              </div>
              {number < STEPS.length ? (
                <span
                  className={cn(
                    "mt-4 h-0.5 min-w-2 flex-1",
                    number < step ? "bg-primary" : "bg-border",
                  )}
                  aria-hidden="true"
                />
              ) : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
