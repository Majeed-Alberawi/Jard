"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Star } from "lucide-react";
import { digits, minutes } from "@/lib/format";
import { ErrorState, Skeleton } from "@/components/ui/misc";
import type { Overview } from "@/server/repo/overview";

const useOverview = () =>
  useQuery({ queryKey: ["overview"], queryFn: async () => (await fetch("/api/overview")).json() as Promise<Overview> });

const TRACK_COLORS = ["#0f8fcf", "#7ccdf3", "#0b5b8a", "#9aa7b4", "#cfd6dc", "#b9a98f"];

export function Landing() {
  const { data, isLoading, isError, refetch } = useOverview();

  return (
    <div className="grid gap-20 md:gap-28">
      {/* Hero */}
      <section className="grid justify-items-center gap-6 pt-6 text-center md:pt-14">
        <span className="rounded-[12px] border border-line px-3 py-1 text-xs text-muted">جرد قناة @alsayyed_ah</span>
        <h1 className="max-w-3xl text-4xl font-medium leading-[1.35] md:text-6xl md:leading-[1.3]">
          عِش مع القناة حتى تُنهي كل فيديوهاتها <span className="text-primary-600">واستخرج رسالتها</span>
        </h1>
        <p className="max-w-xl text-base leading-relaxed text-muted md:text-lg">
          ترتيب زمني من الأقدم، مسار لكل فيديو، ملاحظات وتقييم وتكرار، وفكرة محركة لكل مرحلة.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/today" className="rounded-[12px] bg-fg px-6 py-3 text-sm font-medium text-bg transition hover:opacity-85">ابدأ من حيث توقفت</Link>
          <Link href="/library" className="rounded-[12px] border border-line px-6 py-3 text-sm transition hover:bg-black/4 dark:hover:bg-white/6">تصفّح المكتبة</Link>
        </div>
      </section>

      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : isLoading || !data ? (
        <div className="grid gap-4" aria-busy="true"><Skeleton className="h-28" /><Skeleton className="h-72" /></div>
      ) : (
        <>
          {/* Numbers */}
          <section aria-label="أرقام عامة" className="grid grid-cols-2 gap-px overflow-hidden rounded-[12px] border border-line bg-line md:grid-cols-4">
            {[
              [digits(data.totals.videos), "فيديو مفهرس"],
              [minutes(data.totals.minutes), "إجمالي المدة"],
              [digits(data.totals.series), "سلسلة"],
              [digits(data.totals.books), "كتاباً"],
            ].map(([v, k]) => (
              <div key={k} className="grid gap-1 bg-bg px-6 py-7 text-center">
                <span className="font-display text-3xl font-medium num md:text-4xl">{v}</span>
                <span className="text-sm text-muted">{k}</span>
              </div>
            ))}
          </section>

          {/* Stages */}
          <section aria-labelledby="stages" className="grid gap-10">
            <div className="grid justify-items-center gap-3 text-center">
              <h2 id="stages" className="text-3xl font-medium md:text-4xl">ابدأ من المرحلة المناسبة</h2>
              <p className="max-w-md text-muted">كل مرحلة فترة زمنية من القناة، بدروسها ومدتها وما أنجزته فيها.</p>
            </div>
            <ul className="mx-auto grid w-full max-w-[36rem] grid-cols-1 justify-items-center gap-8 sm:grid-cols-2">
              {data.stages.map((s) => {
                const pct = s.videos ? Math.round((s.done / s.videos) * 100) : 0;
                const years = s.fromYear === s.toYear ? digits(s.fromYear) : `${digits(s.fromYear)} – ${digits(s.toYear)}`;
                return (
                  <li key={s.stage} className="w-full max-w-[17rem]">
                    {/* Book-style card: 12px radius, hairline border, spine shade at the start edge. */}
                    <Link
                      href={`/library?stage=${s.stage}`}
                      className="group relative flex aspect-[5/7] flex-col overflow-hidden rounded-[12px] border border-black/[0.06] bg-stage px-5 pb-4 pt-6 shadow-[0_1px_2px_rgb(0_0_0/0.04),0_10px_28px_-12px_rgb(0_0_0/0.18)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_1px_2px_rgb(0_0_0/0.05),0_18px_36px_-12px_rgb(0_0_0/0.26)] dark:border-white/10"
                    >
                      <span aria-hidden className="absolute inset-y-0 start-0 w-3 bg-gradient-to-l from-transparent to-black/[0.035]" />
                      <h3 className="text-[1.0625rem] font-medium leading-snug">المرحلة {digits(s.stage)}<br />{years}</h3>
                      <hr className="my-4 border-line" />
                      <span className="font-mono text-[10px] tracking-wide text-faint num">{digits(s.videos)} فيديو · {minutes(s.minutes)}</span>
                      <div className="relative mt-2 grid flex-1 place-items-center overflow-hidden rounded-[8px] bg-gradient-to-br from-primary-100 via-primary-200 to-primary-300 dark:from-primary-900 dark:via-primary-800 dark:to-primary-700">
                        {s.image ? (
                          // eslint-disable-next-line @next/next/no-img-element -- user-supplied local covers, sized by the card
                          <img src={s.image} alt={s.imageAlt} loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />
                        ) : (
                          <span className="font-display text-7xl font-semibold text-white/85 num">{digits(s.stage)}</span>
                        )}
                        <div className="absolute inset-x-0 bottom-0 h-1 bg-white/40"><div className="h-full bg-primary-600" style={{ width: `${pct}%` }} /></div>
                      </div>
                      <span className="mt-3 flex items-center justify-between font-mono text-[10px] text-faint num">
                        <span>أُنجز {digits(s.done)}/{digits(s.videos)}</span>
                        <span className="flex items-center gap-1"><Star className="size-3" aria-hidden />{digits(s.central)}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Analyses */}
          <section aria-labelledby="analyses" className="grid gap-8">
            <h2 id="analyses" className="text-center text-3xl font-medium md:text-4xl">القناة بالأرقام</h2>
            <div className="grid gap-5 md:grid-cols-2">
              <div className="rounded-[12px] border border-line bg-stage p-6">
                <h3 className="mb-5 font-medium">الفيديوهات بحسب السنة</h3>
                <YearBars rows={data.byYear} />
              </div>
              <div className="rounded-[12px] border border-line bg-stage p-6">
                <h3 className="mb-5 font-medium">المدة بحسب المسار</h3>
                <TrackSplit rows={data.byTrack} />
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

function YearBars({ rows }: { rows: Overview["byYear"] }) {
  const max = Math.max(1, ...rows.map((r) => r.videos));
  return (
    <div className="flex h-48 items-end gap-1 sm:gap-2" role="img" aria-label="عدد الفيديوهات لكل سنة">
      {rows.map((r) => (
        <div key={r.year} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5">
          <span className="text-[10px] text-muted num sm:text-[11px]">{digits(r.videos)}</span>
          <div className="w-full rounded-t-lg bg-primary-500/80 transition-all" style={{ height: `${(r.videos / max) * 80}%`, minHeight: 4 }} />
          <span className="text-[10px] text-faint num sm:text-[11px]">{digits(String(r.year).slice(2))}</span>
        </div>
      ))}
    </div>
  );
}

function TrackSplit({ rows }: { rows: Overview["byTrack"] }) {
  const total = rows.reduce((s, r) => s + r.minutes, 0) || 1;
  return (
    <div className="grid gap-4">
      <div className="flex h-3 overflow-hidden rounded-full" role="img" aria-label="توزيع المدة على المسارات">
        {rows.map((r, i) => <div key={r.track} style={{ width: `${(r.minutes / total) * 100}%`, background: TRACK_COLORS[i % 6] }} />)}
      </div>
      <ul className="grid gap-2.5 text-sm">
        {rows.map((r, i) => (
          <li key={r.track} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2"><i className="size-2.5 rounded-full" style={{ background: TRACK_COLORS[i % 6] }} />{r.track}</span>
            <span className="text-muted num">{digits(r.videos)} فيديو · {minutes(r.minutes)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
