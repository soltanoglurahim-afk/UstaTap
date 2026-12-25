import type { ReactNode } from "react";

import { BrandLogo } from "@/components/brand-logo";

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="page-enter mx-auto grid min-h-[calc(100vh-64px)] max-w-[1200px] md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <section className="relative hidden overflow-hidden bg-primary p-10 text-primary-foreground md:flex md:flex-col md:justify-between">
        <BrandLogo inverse />
        <div className="relative z-10 max-w-sm">
          <p className="section-label text-primary-foreground/75">Usta Tap</p>
          <h1 className="mt-3 font-heading text-4xl font-bold leading-tight">
            Təmir üçün doğru usta — tanış axtarmadan.
          </h1>
          <p className="mt-5 text-base leading-7 text-primary-foreground/85">
            Problemi yazın, uyğun ustaların təkliflərini müqayisə edin və seçim sizin olsun.
          </p>
        </div>
        <p className="relative z-10 text-sm text-primary-foreground/70">Bakı üçün təmir xidməti</p>
        <div
          className="absolute -right-24 top-24 size-72 rounded-full border-[42px] border-primary-foreground/10"
          aria-hidden="true"
        />
        <div
          className="absolute -bottom-12 right-16 size-36 rounded-full bg-accent/20"
          aria-hidden="true"
        />
      </section>
      <section className="flex items-center justify-center px-4 pb-28 pt-6 sm:px-8 md:py-12">
        <div className="w-full max-w-[520px] rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-8">
          {children}
        </div>
      </section>
    </main>
  );
}
