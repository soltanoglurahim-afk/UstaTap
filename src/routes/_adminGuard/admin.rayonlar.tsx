import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { z } from "zod";

import { AdminDashboard } from "@/components/admin-dashboard";
import { AdminDirectory } from "@/components/admin-directory";

export const Route = createFileRoute("/_adminGuard/admin/rayonlar")({
  validateSearch: z.object({ q: z.string().default("").catch("") }),
  head: () => ({
    meta: [
      { title: "Rayonlar — admin | Usta Tap" },
      {
        name: "description",
        content: "Xidmət rayonları əlavə edin, redaktə edin və aktivliyini idarə edin.",
      },
      { property: "og:title", content: "Rayonlar — admin | Usta Tap" },
      { property: "og:description", content: "Xidmət rayonlarının siyahısını idarə edin." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DistrictsPage,
});

function DistrictsPage() {
  const { q } = Route.useSearch();
  const navigate = useNavigate({ from: "/admin/rayonlar" });
  return (
    <AdminDashboard
      title="Rayonlar"
      searchValue={q}
      onSearchChange={(value) => void navigate({ search: { q: value } })}
    >
      <AdminDirectory kind="districts" search={q} />
    </AdminDashboard>
  );
}
