import type { ReactNode } from "react";

interface PageHeroProps {
  title: string;
  description: string;
  badge?: ReactNode;
}

export function PageHero({ title, description, badge }: PageHeroProps) {
  return (
    <header className="relative h-[148px] overflow-hidden bg-primary text-primary-foreground">
      <div
        className="absolute -right-12 -top-24 size-56 rounded-full border-[36px] border-primary-foreground/10"
        aria-hidden="true"
      />
      <div className="page-container relative flex h-full items-start justify-between gap-4 pb-14 pt-7">
        <div className="min-w-0">
          <h1 className="font-heading text-[28px] font-semibold leading-[1.15] sm:text-[32px]">
            {title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-5 text-primary-foreground/90 sm:text-base">
            {description}
          </p>
        </div>
        {badge ? <div className="shrink-0">{badge}</div> : null}
      </div>
    </header>
  );
}
