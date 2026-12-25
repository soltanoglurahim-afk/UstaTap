import { createFileRoute, Outlet } from "@tanstack/react-router";

import { RequireRole } from "@/components/require-role";

export const Route = createFileRoute("/_adminGuard")({
  component: AdminGuard,
});

function AdminGuard() {
  return (
    <RequireRole allow={["admin"]} adminArea>
      <Outlet />
    </RequireRole>
  );
}
