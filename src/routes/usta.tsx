import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/usta")({
  component: MasterSectionLayout,
});

function MasterSectionLayout() {
  return <Outlet />;
}
