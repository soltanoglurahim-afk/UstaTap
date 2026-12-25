import { createFileRoute, Outlet } from "@tanstack/react-router";

import { RequireRole } from "@/components/require-role";

export const Route = createFileRoute("/_sakin")({
  component: ResidentGuard,
});

function ResidentGuard() {
  return (
    <RequireRole allow={["sakin"]}>
      <Outlet />
    </RequireRole>
  );
}
