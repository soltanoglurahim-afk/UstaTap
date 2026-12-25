import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Droplet,
  Grid3X3,
  Hammer,
  HelpCircle,
  PaintRoller,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";

import { directoryQuery } from "@/lib/queries";

const ICONS: Record<string, LucideIcon> = {
  Santexnika: Droplet,
  Elektrik: Zap,
  "Kafel-metlax": Grid3X3,
  Malyar: PaintRoller,
  "Ümumi təmir": Hammer,
  Bilmirəm: HelpCircle,
};

export function areaIcon(name: string): LucideIcon {
  return ICONS[name] ?? Wrench;
}

/** Areas as cards; each opens the request form with that area chosen. */
export function AreaGrid() {
  const { data } = useQuery(directoryQuery);
  return (
    <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3">
      {data
        ? data.areas.map((area) => {
            const Icon = areaIcon(area.name);
            return (
              <Link
                key={area.id}
                to="/muraciet-yarat"
                search={{ sahe: area.name }}
                className="interactive-card flex min-h-32 flex-col justify-between gap-5 rounded-2xl border border-border bg-surface p-5 shadow-card"
              >
                <span className="grid size-10 place-items-center rounded-lg bg-primary-tint text-primary">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span className="flex items-center justify-between gap-2 font-heading text-lg font-semibold">
                  {area.name}
                  <ArrowRight className="size-4 shrink-0 text-primary" aria-hidden="true" />
                </span>
              </Link>
            );
          })
        : Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="min-h-32 animate-pulse rounded-2xl bg-disabled-bg" />
          ))}
    </div>
  );
}
