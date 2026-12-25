import { useQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";

import { useAuth } from "@/components/auth-context";
import { QueryView } from "@/components/list-loading";
import { RouteNotFound } from "@/components/route-state";
import { myRequestsQuery } from "@/lib/queries";
import type { ResidentRequest } from "@/lib/usta-data";

/** Loads one of the signed-in resident's own requests for a page about it. */
export function ResidentRequestView({
  id,
  children,
}: {
  id: string;
  children: (request: ResidentRequest) => ReactNode;
}) {
  const { user } = useAuth();
  const query = useQuery(myRequestsQuery(user?.id ?? ""));
  if (!query.data) {
    return (
      <main className="page-container py-8">
        <QueryView query={query}>{() => null}</QueryView>
      </main>
    );
  }
  const request = query.data.find((item) => item.id === id);
  return request ? children(request) : <RouteNotFound />;
}
