import { createFileRoute, Outlet } from "@tanstack/react-router";

import { RequireRole } from "@/components/require-role";

export const Route = createFileRoute("/_ustaGuard")({
  component: MasterGuard,
});

function MasterGuard() {
  return (
    <RequireRole allow={["usta"]}>
      <Outlet />
    </RequireRole>
  );
}
