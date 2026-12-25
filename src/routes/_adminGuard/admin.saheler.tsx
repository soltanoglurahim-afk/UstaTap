import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { z } from "zod";

import { AdminDashboard } from "@/components/admin-dashboard";
import { AdminDirectory } from "@/components/admin-directory";

export const Route = createFileRoute("/_adminGuard/admin/saheler")({
  validateSearch: z.object({ q: z.string().default("").catch("") }),
  head: () => ({
    meta: [
      { title: "Sahələr — admin | Usta Tap" },
      {
        name: "description",
        content:
          "Təmir sahələri əlavə edin, redaktə edin və yeni müraciətlərdə görünməsini idarə edin.",
      },
      { property: "og:title", content: "Sahələr — admin | Usta Tap" },
      { property: "og:description", content: "Təmir sahələrinin siyahısını idarə edin." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AreasPage,
});

function AreasPage() {
  const { q } = Route.useSearch();
  const navigate = useNavigate({ from: "/admin/saheler" });
  return (
    <AdminDashboard
      title="Sahələr"
      searchValue={q}
      onSearchChange={(value) => void navigate({ search: { q: value } })}
    >
      <AdminDirectory kind="areas" search={q} />
    </AdminDashboard>
  );
}
