import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import type { ReactNode } from "react";

import appCss from "../styles.css?url";
import { ActionButton } from "@/components/action-button";
import { AppShell } from "@/components/app-shell";
import { AuthProvider } from "@/components/auth-context";
import { ToastProvider } from "@/components/toast-context";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-16">
      <div className="max-w-md text-center">
        <p className="font-heading text-7xl font-bold text-primary">404</p>
        <h1 className="mt-4 font-heading text-2xl font-semibold text-foreground">
          Səhifə tapılmadı
        </h1>
        <p className="mt-2 text-base text-muted-foreground">
          Axtardığınız səhifə mövcud deyil və ya köçürülüb.
        </p>
        <ActionButton asChild className="mt-6">
          <Link to="/">Ana səhifə</Link>
        </ActionButton>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-16">
      <div className="max-w-md text-center">
        <h1 className="font-heading text-2xl font-semibold text-foreground">Səhifə yüklənmədi</h1>
        <p className="mt-3 text-base text-muted-foreground">
          Yenidən cəhd edin və ya ana səhifəyə qayıdın.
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
            <Link to="/">Ana səhifə</Link>
          </ActionButton>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { name: "theme-color", content: "#0E7C7B" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "default" },
      { name: "apple-mobile-web-app-title", content: "Usta Tap" },
      { title: "Usta Tap — Təmir üçün doğru usta" },
      {
        name: "description",
        content: "Təmir müraciəti yaradın, ustaların qiymət və vaxt təkliflərini müqayisə edin.",
      },
      { name: "author", content: "Usta Tap" },
      { property: "og:title", content: "Usta Tap — Təmir üçün doğru usta" },
      {
        property: "og:description",
        content: "Təmir müraciəti yaradın, ustaların qiymət və vaxt təkliflərini müqayisə edin.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,600;9..40,700&family=Inter:wght@400;500;600&display=swap",
      },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      { rel: "manifest", href: "/manifest.json" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="az">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ToastProvider>
          <AppShell />
        </ToastProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
