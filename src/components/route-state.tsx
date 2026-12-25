import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";

import { ActionButton } from "@/components/action-button";

export function RouteError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="page-container py-16 text-center">
      <h1 className="font-heading text-2xl font-semibold">Məlumat yüklənmədi</h1>
      <p className="mt-2 text-muted-foreground">
        Yenidən cəhd edin və ya müraciətlərinizə qayıdın.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <ActionButton
          onClick={() => {
            void router.invalidate();
            reset();
          }}
        >
          Yenidən cəhd et
        </ActionButton>
        <ActionButton variant="secondary" asChild>
          <Link to="/muracietlerim">Müraciətlərim</Link>
        </ActionButton>
      </div>
    </div>
  );
}

export function RouteNotFound() {
  return (
    <div className="page-container py-16 text-center">
      <h1 className="font-heading text-2xl font-semibold">Məlumat tapılmadı</h1>
      <p className="mt-2 text-muted-foreground">Bu səhifə mövcud deyil və ya artıq bağlanıb.</p>
      <ActionButton asChild className="mt-6">
        <Link to="/muracietlerim">Müraciətlərimə qayıt</Link>
      </ActionButton>
    </div>
  );
}
