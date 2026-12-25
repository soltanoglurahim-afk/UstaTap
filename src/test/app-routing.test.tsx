import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it("resolves parent and child screens to their own routes", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const cases = [
      ["/muraciet-yarat", "/muraciet-yarat"],
      ["/usta", "/_ustaGuard/usta/"],
      ["/usta/cavablarim", "/_ustaGuard/usta/cavablarim"],
      ["/admin", "/_adminGuard/admin/"],
      ["/admin/muracietler", "/_adminGuard/admin/muracietler"],
      ["/giris", "/giris"],
      ["/qeydiyyat", "/qeydiyyat"],
      ["/sifre-berpa", "/sifre-berpa"],
      ["/admin/giris", "/admin/giris"],
      ["/bildirisler", "/bildirisler"],
    ] as const;

    for (const [path, routeId] of cases) {
      expect(router.matchRoutes(path).at(-1)?.routeId).toBe(routeId);
    }
  });
});
