import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import {
  ArrowRight,
  BadgeCheck,
  Check,
  FileText,
  LockKeyhole,
  MessageSquare,
  Star,
} from "lucide-react";

import { ActionButton } from "@/components/action-button";
import { AreaGrid } from "@/components/area-grid";
import { useAuth } from "@/components/auth-context";
import { QueryView } from "@/components/list-loading";
import { StatusBadge } from "@/components/status-badge";
import { myRequestsQuery } from "@/lib/queries";

// Only an illustration on the public home page.
const EXAMPLE = {
  initials: "ƏM",
  name: "Əli Məmmədov",
  area: "Santexnika",
  price: "40–60 AZN",
  arrival: "Bu gün, 18:00",
  message: "Salam! Şəkildən görünür ki, kran içəridən sızır. Hissəni özümlə gətirərəm.",
} as const;

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Usta Tap — Təmir üçün doğru usta" },
      {
        name: "description",
        content:
          "Təmir problemini yazın, uyğun ustaların qiymət və vaxt təkliflərini müqayisə edin.",
      },
      { property: "og:title", content: "Usta Tap — Təmir üçün doğru usta" },
      {
        property: "og:description",
        content: "Tanış axtarmadan sahənizə və rayonunuza uyğun usta tapın.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

const HOW_STEPS = [
  {
    icon: FileText,
    title: "Müraciət yazırsınız",
    text: "Problemi, rayonu və uyğun vaxtı qısa qeyd edin.",
  },
  {
    icon: MessageSquare,
    title: "Ustalar cavab verir",
    text: "Qiymət aralığını və gələ biləcəkləri vaxtı görün.",
  },
  {
    icon: Star,
    title: "Ən uyğununu seçirsiniz",
    text: "Rəyləri müqayisə edin və usta ilə birbaşa əlaqə saxlayın.",
  },
] as const;

const TRUST_ITEMS = [
  { icon: BadgeCheck, text: "Ustalar admin tərəfindən təsdiqlənir" },
  { icon: LockKeyhole, text: "Nömrəniz yalnız seçdiyiniz ustaya görünür" },
  { icon: Check, text: "Ödəniş birbaşa ustaya — komissiya yoxdur" },
] as const;

function HomePage() {
  const { role, user } = useAuth();
  if (role === "usta") return <Navigate to="/usta" />;
  if (role === "admin") return <Navigate to="/admin" />;
  if (role === "sakin" && user) return <ResidentHome id={user.id} name={user.name} />;

  return (
    <main className="page-enter">
      <section className="relative overflow-hidden bg-primary text-primary-foreground">
        <div
          className="absolute -right-20 -top-24 size-[260px] rounded-full border-[40px] border-primary-foreground/10"
          aria-hidden="true"
        />
        <div
          className="absolute -bottom-20 right-[28%] size-[180px] rounded-full bg-accent/15"
          aria-hidden="true"
        />
        <div className="page-container relative grid items-center gap-12 py-14 lg:grid-cols-[minmax(0,1.05fr)_minmax(380px,0.95fr)] lg:py-20">
          <div className="max-w-2xl">
            <p className="mb-5 inline-flex rounded-full border border-primary-foreground/30 px-3 py-1.5 text-sm font-medium">
              Bakı üçün təmir xidməti
            </p>
            <h1 className="font-heading text-[40px] font-bold leading-[1.1] tracking-[-0.035em] sm:text-[52px]">
              Təmir üçün doğru usta — tanış axtarmadan.
            </h1>
            <p className="mt-6 max-w-xl text-[17px] leading-7 text-primary-foreground/90 sm:text-lg">
              Problemi yazın, sahənizə və rayonunuza uyğun ustalar özləri qiymət və vaxtla cavab
              versin.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ActionButton variant="inverse" asChild className="min-h-12 px-6">
                <Link to="/muraciet-yarat" search={{}}>
                  Usta tap <ArrowRight aria-hidden="true" />
                </Link>
              </ActionButton>
              <ActionButton variant="outlineInverse" asChild className="min-h-12 px-6">
                <Link to="/qeydiyyat" search={{ rol: "usta" }}>
                  Ustayam, qeydiyyatdan keçim
                </Link>
              </ActionButton>
            </div>
          </div>

          <div className="space-y-4 lg:py-4" aria-label="Nümunə usta axtarışı">
            <article className="rounded-[14px] bg-surface p-5 text-foreground shadow-story">
              <div className="flex items-start gap-3">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary-tint text-sm font-bold text-primary-hover">
                  1
                </span>
                <div>
                  <h2 className="font-heading text-lg font-semibold">Kran sızır</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Santexnika · Yasamal ·{" "}
                    <span className="font-medium text-accent-ink">Təcili</span>
                  </p>
                </div>
              </div>
            </article>
            <article className="rounded-[14px] bg-surface p-5 text-foreground shadow-story sm:ml-8">
              <div className="flex items-start gap-3">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary-tint text-sm font-bold text-primary-hover">
                  2
                </span>
                <div>
                  <h2 className="font-heading text-lg font-semibold">Usta cavab verdi</h2>
                  <p className="mt-1 text-sm text-muted-foreground">40–60 AZN · Bu gün, 18:00</p>
                </div>
              </div>
            </article>
            <article className="rounded-[14px] bg-surface p-5 text-foreground shadow-story sm:ml-16">
              <div className="flex items-start gap-3">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-success text-success-foreground">
                  <Check className="size-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-heading text-lg font-semibold">İş görüldü</h2>
                  <p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                    <span className="flex gap-0.5" aria-label="5 ulduz">
                      {Array.from({ length: 5 }, (_, index) => (
                        <Star
                          key={index}
                          className="size-4 fill-accent text-accent"
                          aria-hidden="true"
                        />
                      ))}
                    </span>
                    rəy yazıldı
                  </p>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="bg-surface py-16 sm:py-20" aria-labelledby="how-title">
        <div className="page-container">
          <div className="max-w-xl">
            <p className="section-label text-primary-hover">Sadə proses</p>
            <h2 id="how-title" className="mt-2 font-heading text-3xl font-semibold">
              Necə işləyir?
            </h2>
          </div>
          <ol className="relative mt-10 grid gap-8 md:grid-cols-3 md:gap-10">
            <div
              className="absolute left-[16%] right-[16%] top-6 hidden h-px bg-primary/30 md:block"
              aria-hidden="true"
            />
            {HOW_STEPS.map((step) => (
              <li
                key={step.title}
                className="relative flex gap-4 md:flex-col md:items-center md:text-center"
              >
                <span className="relative z-10 grid size-12 shrink-0 place-items-center rounded-full border-4 border-surface bg-primary-tint text-primary">
                  <step.icon className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-heading text-xl font-semibold">{step.title}</h3>
                  <p className="mt-2 text-[15px] leading-6 text-muted-foreground">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="py-16 sm:py-20" aria-labelledby="areas-title">
        <div className="page-container">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="section-label text-primary-hover">Təmir sahələri</p>
              <h2 id="areas-title" className="mt-2 font-heading text-3xl font-semibold">
                Hansı kömək lazımdır?
              </h2>
            </div>
            <p className="max-w-md text-sm text-muted-foreground">
              Sahəni seçin, forma sizin üçün hazır açılsın.
            </p>
          </div>
          <AreaGrid />
        </div>
      </section>

      <section className="dot-grid py-16 sm:py-20" aria-labelledby="trust-title">
        <div className="page-container grid items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="section-label text-primary-hover">Rahat seçim</p>
            <h2 id="trust-title" className="mt-2 font-heading text-3xl font-semibold">
              Qərar sizdədir, məlumat açıqdır
            </h2>
            <div className="mt-7 space-y-3">
              {TRUST_ITEMS.map((item) => (
                <div
                  key={item.text}
                  className="flex items-center gap-3 rounded-xl border border-border bg-surface p-4 shadow-card"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary-tint text-primary">
                    <item.icon className="size-4" aria-hidden="true" />
                  </span>
                  <p className="text-sm font-medium leading-6 sm:text-base">{item.text}</p>
                </div>
              ))}
            </div>
          </div>

          <article className="rounded-2xl border border-border bg-surface p-6 shadow-card">
            <p className="section-label mb-4 text-muted-foreground">Nümunə cavab</p>
            <div className="flex items-center gap-3">
              <div
                className="grid size-12 place-items-center rounded-full bg-primary-tint font-heading text-lg font-bold text-primary-hover"
                aria-hidden="true"
              >
                {EXAMPLE.initials}
              </div>
              <div>
                <h3 className="font-heading text-xl font-semibold">{EXAMPLE.name}</h3>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="rounded-full bg-primary-tint px-3 py-1.5 text-sm font-medium text-primary-hover">
                {EXAMPLE.area}
              </span>
              <span className="rounded-full bg-success-tint px-3 py-1.5 text-sm font-medium text-success-ink">
                Təsdiqlənib
              </span>
            </div>
            <dl className="mt-5 grid grid-cols-2 gap-4 border-y border-border py-4">
              <div>
                <dt className="text-sm text-muted-foreground">Qiymət aralığı</dt>
                <dd className="mt-1 font-semibold">{EXAMPLE.price}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Gələ biləcəyi vaxt</dt>
                <dd className="mt-1 font-semibold">{EXAMPLE.arrival}</dd>
              </div>
            </dl>
            <blockquote className="mt-5 text-[15px] italic leading-6 text-muted-foreground">
              “{EXAMPLE.message}”
            </blockquote>
          </article>
        </div>
      </section>

      <section className="bg-primary py-12 text-primary-foreground">
        <div className="page-container flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-heading text-3xl font-semibold">
              Usta tapmaq bir neçə dəqiqə çəkir
            </h2>
            <p className="mt-2 text-primary-foreground/85">
              Problemi yazın, uyğun təklifləri bir yerdə görün.
            </p>
          </div>
          <ActionButton variant="inverse" asChild className="shrink-0 px-6">
            <Link to="/muraciet-yarat" search={{}}>
              Müraciət yarat
            </Link>
          </ActionButton>
        </div>
      </section>
    </main>
  );
}

function ResidentHome({ id, name }: { id: string; name: string }) {
  const requests = useQuery(myRequestsQuery(id));
  return (
    <main className="page-container page-enter py-8 md:py-12">
      <section className="relative overflow-hidden rounded-2xl bg-primary p-6 text-primary-foreground shadow-card sm:p-10">
        <div className="relative z-10 max-w-2xl">
          <p className="text-sm font-medium text-primary-foreground/80">Sakin hesabı</p>
          <h1 className="mt-2 font-heading text-3xl font-bold sm:text-4xl">
            Salam, {name.split(" ")[0]}
          </h1>
          <p className="mt-3 max-w-xl text-base leading-7 text-primary-foreground/85">
            Yeni təmir problemini yazın və uyğun ustaların təkliflərini müqayisə edin.
          </p>
          <ActionButton variant="inverse" asChild className="mt-6">
            <Link to="/muraciet-yarat" search={{}}>
              Yeni müraciət yarat <ArrowRight aria-hidden="true" />
            </Link>
          </ActionButton>
        </div>
        <div
          className="absolute -right-16 -top-20 size-64 rounded-full border-[36px] border-primary-foreground/10"
          aria-hidden="true"
        />
      </section>

      <section className="mt-10" aria-labelledby="recent-requests-title">
        <div className="flex items-end justify-between gap-4">
          <h2 id="recent-requests-title" className="font-heading text-2xl font-semibold">
            Son müraciətlər
          </h2>
          <Link
            to="/muracietlerim"
            className="inline-flex min-h-11 items-center text-sm font-semibold text-primary-hover"
          >
            Hamısına bax
          </Link>
        </div>
        <div className="mt-4">
          <QueryView query={requests}>
            {(items) =>
              items.length === 0 ? (
                <p className="rounded-2xl border border-border bg-surface p-6 text-center text-base text-muted-foreground shadow-card">
                  İlk müraciətinizi yaradın; usta cavabları burada görünəcək.
                </p>
              ) : (
                <div className="grid gap-3 md:grid-cols-3">
                  {items.slice(0, 3).map((request) => (
                    <Link
                      key={request.id}
                      to="/muracietlerim"
                      search={{ id: request.id }}
                      className="interactive-card rounded-2xl border border-border bg-surface p-5 shadow-card"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-heading text-lg font-semibold">{request.area}</h3>
                        <StatusBadge status={request.status} />
                      </div>
                      <p className="mt-2 text-sm text-muted-foreground">
                        {request.district} · {request.timing}
                      </p>
                      <p className="mt-3 line-clamp-2 text-sm leading-6">{request.description}</p>
                    </Link>
                  ))}
                </div>
              )
            }
          </QueryView>
        </div>
      </section>

      <section className="mt-10" aria-labelledby="resident-areas-title">
        <h2 id="resident-areas-title" className="font-heading text-2xl font-semibold">
          Hansı kömək lazımdır?
        </h2>
        <AreaGrid />
      </section>
    </main>
  );
}
