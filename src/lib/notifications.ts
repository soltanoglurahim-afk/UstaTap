export interface NotificationSource {
  kind: string;
  requestId: string | null;
  /** "Santexnika · Yasamal"; empty when the request is no longer visible to this person. */
  place: string;
}

export function describeNotification({ kind, requestId, place }: NotificationSource): {
  text: string;
  to: string;
} {
  const suffix = place ? ` (${place})` : "";
  const request = requestId ? `?id=${requestId}` : "";
  switch (kind) {
    case "new_request":
      return { text: `Sizə uyğun yeni müraciət var${suffix}`, to: "/usta" };
    case "new_response":
      return { text: `Müraciətinizə usta cavab verdi${suffix}`, to: `/muracietlerim${request}` };
    case "master_selected":
      return { text: `Sakin sizi seçdi, nömrə açıldı${suffix}`, to: "/usta/cavablarim" };
    case "request_cancelled":
      return { text: `Sakin müraciəti ləğv etdi${suffix}`, to: "/usta/cavablarim" };
    case "review_due":
      return {
        text: `İşi qiymətləndirin${suffix}`,
        to: requestId ? `/rey/${requestId}` : "/muracietlerim",
      };
    case "new_review":
      return { text: "Profilinizə yeni rəy yazıldı", to: "/usta/profil" };
    case "master_approved":
      return { text: "Profiliniz təsdiqləndi", to: "/usta" };
    case "master_rejected":
      return { text: "Profiliniz rədd edildi. Səbəbə baxın", to: "/usta/profil" };
    default:
      return { text: "Yeni bildiriş", to: "/bildirisler" };
  }
}
