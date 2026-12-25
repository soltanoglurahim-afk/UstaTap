import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { CircleAlert, ExternalLink, Image, Plus, Star } from "lucide-react";

import { AccountSecurity } from "@/components/account-security";
import { ActionButton } from "@/components/action-button";
import { AppDialog } from "@/components/app-dialog";
import { useAuth } from "@/components/auth-context";
import { AddImages, ImageTiles } from "@/components/images";
import { QueryView } from "@/components/list-loading";
import { MasterDashboard } from "@/components/master-dashboard";
import { useAction } from "@/components/toast-context";
import { addWorkImages, removeWorkImage, workImageUrl } from "@/lib/actions";
import { getInitials } from "@/lib/auth-data";
import { directoryQuery, masterQuery, unwrap, type MasterPage } from "@/lib/queries";
import { MAX_WORK_IMAGES, validateMasterProfile } from "@/lib/request-rules";
import { supabase } from "@/lib/supabase";
import { formatRating, type Area, type NamedItem } from "@/lib/usta-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_ustaGuard/usta/profil")({
  head: () => ({
    meta: [
      { title: "Profilim — usta kabineti | Usta Tap" },
      {
        name: "description",
        content:
          "Usta profilinizdə sahələri, rayonları, iş şəkillərini və rəy cavablarını idarə edin.",
      },
      { property: "og:title", content: "Profilim — usta kabineti | Usta Tap" },
      {
        property: "og:description",
        content: "Usta profilinizi və sakin rəylərinə cavablarınızı idarə edin.",
      },
      { property: "og:type", content: "profile" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MasterProfileEditPage,
});

function MasterProfileEditPage() {
  const { user } = useAuth();
  const directory = useQuery(directoryQuery);
  const profile = useQuery(masterQuery(user?.id ?? ""));

  if (!directory.data || !profile.data) {
    return (
      <MasterDashboard>
        <QueryView query={directory.data ? profile : directory}>{() => null}</QueryView>
      </MasterDashboard>
    );
  }
  return <ProfileEditor {...directory.data} page={profile.data} />;
}

function ProfileEditor({
  areas,
  districts,
  page: { master, workImages, reviews },
}: {
  areas: Area[];
  districts: NamedItem[];
  page: MasterPage;
}) {
  const { busy, run } = useAction();
  const [areaIds, setAreaIds] = useState(() => master.areas.map((area) => area.id));
  const [districtIds, setDistrictIds] = useState(() => master.districts.map((item) => item.id));
  const [bio, setBio] = useState(master.bio);
  const [urgent, setUrgent] = useState(master.urgent);
  const [error, setError] = useState<string | null>(null);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [reportedId, setReportedId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState("Saxta rəy");
  const [reportNote, setReportNote] = useState("");

  const save = () => {
    const chosenAreas = areas.filter((area) => areaIds.includes(area.id));
    const chosenDistricts = districts.filter((district) => districtIds.includes(district.id));
    const problem = validateMasterProfile(chosenAreas, chosenDistricts);
    setError(problem);
    if (problem) return;
    void run(
      () =>
        unwrap(
          supabase.rpc("save_master_profile", {
            p_bio: bio,
            p_accepts_urgent: urgent,
            p_area_ids: chosenAreas.map((area) => area.id),
            p_district_ids: chosenDistricts.map((district) => district.id),
          }),
        ),
      "Profiliniz yeniləndi",
    );
  };

  const sendReply = async (reviewId: string) => {
    const sent = await run(
      () =>
        unwrap(
          supabase.rpc("reply_to_review", { p_review_id: reviewId, p_reply: replyText.trim() }),
        ),
      "Rəyə cavabınız göndərildi",
    );
    if (sent) setReplyingTo(null);
  };

  const sendReport = async () => {
    if (!reportedId) return;
    await run(
      () =>
        unwrap(
          supabase.rpc("report_review", {
            p_review_id: reportedId,
            p_reason: reportReason,
            p_note: reportNote,
          }),
        ),
      "Şikayətiniz qeydə alındı",
    );
    setReportedId(null);
    setReportNote("");
  };
  return (
    <MasterDashboard>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="space-y-6">
          <section
            className="rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6"
            aria-labelledby="profile-main-title"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div
                  className="grid size-16 place-items-center rounded-full bg-primary-tint font-heading text-xl font-bold text-primary-hover"
                  aria-hidden="true"
                >
                  {getInitials(master.name)}
                </div>
                <div>
                  <h2 id="profile-main-title" className="font-heading text-2xl font-semibold">
                    {master.name}
                  </h2>
                  <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
                    {master.rating !== null ? (
                      <>
                        <Star className="size-4 fill-accent text-accent" aria-hidden="true" />{" "}
                        {formatRating(master.rating)} · {master.reviewCount} rəy
                      </>
                    ) : (
                      "Yeni usta · Hələ rəy yoxdur"
                    )}
                  </p>
                </div>
              </div>
              {master.status === "approved" ? (
                <ActionButton variant="secondary" asChild>
                  <Link to="/usta/$id" params={{ id: master.id }}>
                    <ExternalLink aria-hidden="true" /> Profilə sakin kimi bax
                  </Link>
                </ActionButton>
              ) : null}
            </div>
          </section>

          <section
            className="rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6"
            aria-labelledby="profile-areas-title"
          >
            <h2 id="profile-areas-title" className="font-heading text-xl font-semibold">
              Sahələr
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">Gördüyünüz işləri seçin.</p>
            <Chips
              items={areas.filter((area) => area.kind !== "unknown")}
              chosen={areaIds}
              onChange={(ids) => {
                setAreaIds(ids);
                setError(null);
              }}
            />
            {error ? (
              <p
                className="mt-3 flex items-start gap-2 text-sm font-medium text-error"
                role="alert"
              >
                <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                {error}
              </p>
            ) : null}

            <h2 className="mt-7 font-heading text-xl font-semibold">Rayonlar</h2>
            <Chips
              items={districts}
              chosen={districtIds}
              onChange={(ids) => {
                setDistrictIds(ids);
                setError(null);
              }}
            />

            <h2 className="mt-7 font-heading text-xl font-semibold">Haqqınızda</h2>
            <label htmlFor="master-bio" className="sr-only">
              Qısa təqdimat
            </label>
            <textarea
              id="master-bio"
              className="field-control mt-3"
              maxLength={200}
              value={bio}
              onChange={(event) => setBio(event.target.value)}
              placeholder="Təcrübəniz və iş yanaşmanız haqqında yazın"
            />
            <p className="mt-1 text-right text-sm text-muted-foreground">{bio.length}/200</p>
            <label className="mt-2 flex min-h-11 cursor-pointer items-center gap-3 text-sm font-medium">
              <input
                type="checkbox"
                checked={urgent}
                onChange={(event) => setUrgent(event.target.checked)}
                className="size-5 accent-primary"
              />
              Təcili işə gələ bilərəm
            </label>
            <ActionButton fullWidth className="mt-5 lg:hidden" onClick={save} disabled={busy}>
              Dəyişiklikləri saxla
            </ActionButton>
          </section>

          <section
            className="rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6"
            aria-labelledby="works-title"
          >
            <h2 id="works-title" className="font-heading text-xl font-semibold">
              Gördüyü işlər
            </h2>
            <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-5">
              <ImageTiles
                images={workImages.map((image) => ({
                  key: image.id,
                  url: workImageUrl(image.path),
                }))}
                onRemove={(index) => {
                  const image = workImages[index];
                  if (image) void run(() => removeWorkImage(image), "Şəkil silindi");
                }}
                className="contents"
              />
              <AddImages
                room={MAX_WORK_IMAGES - workImages.length}
                disabled={busy}
                onAdd={(files) =>
                  void run(() => addWorkImages(master.id, files), "Şəkil əlavə edildi")
                }
              >
                <Plus className="size-5" aria-hidden="true" /> Şəkil əlavə et
              </AddImages>
            </div>
          </section>

          <AccountSecurity />

          <section
            className="rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6"
            aria-labelledby="master-reviews-title"
          >
            <h2 id="master-reviews-title" className="font-heading text-xl font-semibold">
              Rəylər
            </h2>
            <div className="mt-4 space-y-4">
              {reviews.length === 0 ? (
                <p className="rounded-xl border border-border bg-background p-4 text-sm text-muted-foreground">
                  Sakin rəyləri burada görünəcək.
                </p>
              ) : null}
              {reviews.map((review) => {
                return (
                  <article key={review.id} className="rounded-xl border border-border p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold">{review.author}</h3>
                      <div className="flex gap-0.5" aria-label={`${review.rating} ulduz`}>
                        {Array.from({ length: 5 }, (_, starIndex) => (
                          <Star
                            key={starIndex}
                            className={
                              starIndex < review.rating
                                ? "size-4 fill-accent text-accent"
                                : "size-4 text-border"
                            }
                            aria-hidden="true"
                          />
                        ))}
                      </div>
                    </div>
                    <p className="mt-2 text-sm leading-6">
                      {review.text || "Ulduzla qiymətləndirib."}
                    </p>
                    {review.reply ? (
                      <p className="mt-3 border-l-2 border-primary pl-3 text-sm text-muted-foreground">
                        <span className="font-medium">Siz:</span> {review.reply}
                      </p>
                    ) : null}
                    <div className="mt-3 flex flex-wrap gap-4">
                      {review.reply ? null : (
                        <button
                          type="button"
                          onClick={() => {
                            setReplyingTo(replyingTo === review.id ? null : review.id);
                            setReplyText("");
                          }}
                          className="min-h-11 text-sm font-medium text-primary-hover underline underline-offset-4"
                        >
                          Cavab yaz
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setReportedId(review.id)}
                        className="min-h-11 text-sm font-medium text-muted-foreground underline underline-offset-4"
                      >
                        Şikayət et
                      </button>
                    </div>
                    {replyingTo === review.id ? (
                      <div className="mt-2 rounded-xl bg-background p-3">
                        <label htmlFor={`reply-${review.id}`} className="text-sm font-medium">
                          Cavabınız
                        </label>
                        <textarea
                          id={`reply-${review.id}`}
                          className="field-control mt-2"
                          value={replyText}
                          onChange={(event) => setReplyText(event.target.value)}
                          maxLength={300}
                        />
                        <ActionButton
                          className="mt-3"
                          onClick={() => void sendReply(review.id)}
                          disabled={busy || !replyText.trim()}
                        >
                          Göndər
                        </ActionButton>
                      </div>
                    ) : null}
                  </article>
                );
              })}
            </div>
          </section>
        </div>

        <aside className="rounded-2xl border border-border bg-surface p-5 shadow-card lg:sticky lg:top-24">
          <Image className="size-7 text-primary" aria-hidden="true" />
          <h2 className="mt-3 font-heading text-lg font-semibold">
            Profiliniz sizin vitrininizdir
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Dəqiq sahələr və aktual iş şəkilləri sakinlərin seçimini asanlaşdırır.
          </p>
          <ActionButton fullWidth className="mt-5 hidden lg:flex" onClick={save} disabled={busy}>
            Dəyişiklikləri saxla
          </ActionButton>
        </aside>
      </div>

      <AppDialog
        open={reportedId !== null}
        onOpenChange={(open) => {
          if (!open) setReportedId(null);
        }}
        title="Rəyi şikayət et"
        description="Səbəbi seçin. Admin rəyi və qeydinizi nəzərdən keçirəcək."
        footer={
          <>
            <ActionButton variant="secondary" onClick={() => setReportedId(null)}>
              Ləğv et
            </ActionButton>
            <ActionButton onClick={() => void sendReport()} disabled={busy}>
              Şikayəti göndər
            </ActionButton>
          </>
        }
      >
        <fieldset className="mt-5 space-y-2">
          <legend className="sr-only">Şikayət səbəbi</legend>
          {["Saxta rəy", "Təhqir və ya kobud dil", "Digər"].map((reason) => (
            <label
              key={reason}
              className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-border px-3 text-sm"
            >
              <input
                type="radio"
                name="report-reason"
                value={reason}
                checked={reportReason === reason}
                onChange={() => setReportReason(reason)}
                className="size-4 accent-primary"
              />
              {reason}
            </label>
          ))}
        </fieldset>
        <label htmlFor="report-note" className="mt-4 block text-sm font-medium">
          Qeyd
        </label>
        <textarea
          id="report-note"
          className="field-control mt-2"
          maxLength={500}
          value={reportNote}
          onChange={(event) => setReportNote(event.target.value)}
        />
      </AppDialog>
    </MasterDashboard>
  );
}

function Chips({
  items,
  chosen,
  onChange,
}: {
  items: NamedItem[];
  chosen: number[];
  onChange: (ids: number[]) => void;
}) {
  return (
    <div className="mt-4 flex flex-wrap gap-2">
      {items.map((item) => {
        const isChosen = chosen.includes(item.id);
        return (
          <button
            key={item.id}
            type="button"
            onClick={() =>
              onChange(isChosen ? chosen.filter((id) => id !== item.id) : [...chosen, item.id])
            }
            aria-pressed={isChosen}
            className={cn(
              "min-h-11 rounded-full border px-4 text-sm font-medium",
              isChosen
                ? "border-primary bg-primary-tint text-primary-hover"
                : "border-border bg-surface text-muted-foreground",
            )}
          >
            {item.name}
          </button>
        );
      })}
    </div>
  );
}
