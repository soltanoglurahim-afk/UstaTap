import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/admin")({
  component: AdminSectionLayout,
});

function AdminSectionLayout() {
  return <Outlet />;
}
