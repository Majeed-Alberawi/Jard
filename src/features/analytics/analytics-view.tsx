"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CalendarClock, Gauge, Repeat } from "lucide-react";
import { digits, minutes } from "@/lib/format";
import { pct } from "@/lib/stats";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/misc";
import type { AnalyticsData } from "@/server/repo/analytics";

const C = { primary: "#0f8fcf", soft: "#7ccdf3", deep: "#0b5b8a", grid: "rgb(120 110 100 / 0.18)", text: "#8f887d" };
const TRACK_COLORS = [C.primary, C.soft, C.deep, "#9aa7b4", "#cfd6dc", "#b9a98f"];

const short = (d: string) => `${Number(d.slice(8))}/${Number(d.slice(5, 7))}`;
const longDate = (d: string) => new Intl.DateTimeFormat("ar", { day: "numeric", month: "long", year: "numeric", numberingSystem: "latn" }).format(new Date(`${d}T12:00:00Z`));

const card = "rounded-[12px] border border-line bg-stage p-5";

export function AnalyticsView() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["analytics"],
    queryFn: async () => {
      const r = await fetch("/api/analytics");
      if (!r.ok) throw new Error(String(r.status));
      return (await r.json()) as AnalyticsData;
    },
    staleTime: 0,
  });

  return (
    <div className="grid gap-6">
      <header>
        <h1 className="text-3xl font-semibold">التحليلات</h1>
        <p className="mt-1 text-sm text-muted">تقدمك ووقتك ووتيرتك، بتوقيت {data?.timeZone ?? "…"}.</p>
      </header>
      {isError ? <ErrorState onRetry={() => refetch()} /> : isLoading || !data ? (
        <div className="grid gap-4 md:grid-cols-2" aria-busy="true">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-64" />)}</div>
      ) : <Body d={data} />}
    </div>
  );
}

function Body({ d }: { d: AnalyticsData }) {
  const hasStudy = d.daily.some((x) => x.minutes > 0);
  const hasProgress = d.progress.length > 0 && d.progress[d.progress.length - 1].videos > 0;
  return (
    <>
      <div className="grid gap-4 md:grid-cols-3">
        <section className={card} aria-label="وتيرة الإنجاز">
          <h2 className="mb-3 flex items-center gap-2 font-medium"><Gauge className="size-4 text-primary-600" aria-hidden />الوتيرة والإنجاز المتوقع</h2>
          {d.pace.finishDate ? (
            <>
              <p className="font-display text-2xl font-medium">{longDate(d.pace.finishDate)}</p>
              <p className="num mt-1 text-sm text-muted">بعد {digits(d.pace.daysLeft ?? 0)} يوماً بوتيرة {digits(Math.round(d.pace.perDay))} دقيقة محتوى يومياً (آخر ١٤ يوماً)</p>
            </>
          ) : (
            <p className="text-sm text-muted">{d.pace.remainingMin <= 0 ? "أنهيتَ كل المحتوى." : "لا إنجاز كافٍ في آخر ١٤ يوماً لتقدير موعد الانتهاء. أنهِ بعض الفيديوهات أولاً."}</p>
          )}
          <p className="num mt-3 border-t border-line pt-3 text-xs text-muted">المتبقي {minutes(d.pace.remainingMin)} من المحتوى</p>
        </section>

        <section className={card} aria-label="الالتزام بالوتيرة المتوقعة">
          <h2 className="mb-3 flex items-center gap-2 font-medium"><CalendarClock className="size-4 text-primary-600" aria-hidden />الفعلي مقابل المتوقع</h2>
          <p className="num font-display text-2xl font-medium">{digits(d.pace.studyPerDay)}<span className="text-base text-muted"> من {digits(d.goalMin)} د يومياً</span></p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-black/8 dark:bg-white/10" role="progressbar" aria-valuenow={pct(d.pace.studyPerDay, d.goalMin)} aria-valuemin={0} aria-valuemax={100} aria-label="متوسط الدراسة مقابل الهدف">
            <div className="h-full rounded-full bg-primary-500" style={{ width: `${pct(d.pace.studyPerDay, d.goalMin)}%` }} />
          </div>
          <p className="mt-3 text-xs text-muted">متوسط دقائق الدراسة الفعلية في آخر ١٤ يوماً مقابل هدفك اليومي.</p>
        </section>

        <section className={card} aria-label="الالتزام بالمراجعة">
          <h2 className="mb-3 flex items-center gap-2 font-medium"><Repeat className="size-4 text-primary-600" aria-hidden />الالتزام بالمراجعة</h2>
          {d.reviews.adherence == null ? (
            <p className="text-sm text-muted">لا مراجعات استحقّت في آخر ٣٠ يوماً. <Link href="/review" className="text-primary-700 underline dark:text-primary-300">المراجعة</Link></p>
          ) : (
            <>
              <p className="num font-display text-2xl font-medium">{digits(d.reviews.adherence)}٪</p>
              <p className="num mt-1 text-sm text-muted">أُنجزت {digits(d.reviews.doneLast30)} من {digits(d.reviews.dueLast30)} مراجعة مستحقة</p>
            </>
          )}
          {d.reviews.overdueNow > 0 && <p className="num mt-3 border-t border-line pt-3 text-xs text-amber-700 dark:text-amber-400">{digits(d.reviews.overdueNow)} متأخرة الآن</p>}
        </section>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <section className={card} aria-label="التقدم عبر الزمن">
          <h2 className="mb-4 font-medium">التقدم عبر الزمن <span className="text-xs font-normal text-faint">(فيديوهات منتهية، تراكمياً)</span></h2>
          {!hasProgress ? <Empty text="لم تُنهِ فيديوهات بعد." /> : (
            <Chart>
              <AreaChart data={d.progress} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
                <defs><linearGradient id="g" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor={C.primary} stopOpacity={0.35} /><stop offset="100%" stopColor={C.primary} stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid stroke={C.grid} vertical={false} />
                <XAxis dataKey="date" reversed tickFormatter={short} tick={{ fontSize: 11, fill: C.text }} tickLine={false} axisLine={false} minTickGap={24} />
                <YAxis orientation="right" allowDecimals={false} tick={{ fontSize: 11, fill: C.text }} tickLine={false} axisLine={false} width={32} />
                <Tooltip content={<Tip unit="فيديو" />} />
                <Area dataKey="videos" stroke={C.primary} strokeWidth={2} fill="url(#g)" />
              </AreaChart>
            </Chart>
          )}
        </section>

        <section className={card} aria-label="دقائق الدراسة اليومية">
          <h2 className="mb-4 font-medium">دقائق الدراسة اليومية <span className="text-xs font-normal text-faint">(٣٠ يوماً)</span></h2>
          {!hasStudy ? <Empty text="لا دراسة مسجلة بعد. شغّل فيديو ليبدأ الحساب." /> : (
            <Chart>
              <BarChart data={d.daily} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
                <CartesianGrid stroke={C.grid} vertical={false} />
                <XAxis dataKey="date" reversed tickFormatter={short} tick={{ fontSize: 11, fill: C.text }} tickLine={false} axisLine={false} minTickGap={20} />
                <YAxis orientation="right" tick={{ fontSize: 11, fill: C.text }} tickLine={false} axisLine={false} width={32} />
                <Tooltip content={<Tip unit="د" />} cursor={{ fill: "rgb(120 110 100 / 0.08)" }} />
                <ReferenceLine y={d.goalMin} stroke={C.deep} strokeDasharray="4 4" label={{ value: "الهدف", fontSize: 11, fill: C.deep, position: "insideTopLeft" }} />
                <Bar dataKey="minutes" fill={C.primary} radius={[4, 4, 0, 0]} />
              </BarChart>
            </Chart>
          )}
        </section>

        <section className={card} aria-label="دقائق الدراسة الأسبوعية">
          <h2 className="mb-4 font-medium">دقائق الدراسة الأسبوعية <span className="text-xs font-normal text-faint">(١٢ أسبوعاً، تبدأ السبت)</span></h2>
          {!hasStudy ? <Empty text="لا دراسة مسجلة بعد." /> : (
            <Chart>
              <BarChart data={d.weekly} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
                <CartesianGrid stroke={C.grid} vertical={false} />
                <XAxis dataKey="week" reversed tickFormatter={short} tick={{ fontSize: 11, fill: C.text }} tickLine={false} axisLine={false} />
                <YAxis orientation="right" tick={{ fontSize: 11, fill: C.text }} tickLine={false} axisLine={false} width={32} />
                <Tooltip content={<Tip unit="د" />} cursor={{ fill: "rgb(120 110 100 / 0.08)" }} />
                <Bar dataKey="minutes" fill={C.soft} radius={[4, 4, 0, 0]} />
              </BarChart>
            </Chart>
          )}
        </section>

        <section className={card} aria-label="توزيع الوقت على المسارات">
          <h2 className="mb-4 font-medium">توزيع الوقت على المسارات</h2>
          {!d.byTrack.length ? <Empty text="لا وقت مسجل بعد." /> : (
            <div className="grid gap-4">
              <div className="flex h-3 overflow-hidden rounded-full" role="img" aria-label="نسب الوقت لكل مسار">
                {d.byTrack.map((t, i) => <div key={t.track} style={{ width: `${pct(t.minutes, d.byTrack.reduce((s, x) => s + x.minutes, 0))}%`, background: TRACK_COLORS[i % 6] }} />)}
              </div>
              <ul className="grid gap-2 text-sm">
                {d.byTrack.map((t, i) => (
                  <li key={t.track} className="flex items-center justify-between"><span className="flex items-center gap-2"><i className="size-2.5 rounded-full" style={{ background: TRACK_COLORS[i % 6] }} />{t.track}</span><span className="num text-muted">{minutes(t.minutes)}</span></li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <section className={card} aria-label="التقدم بحسب السلسلة">
          <h2 className="mb-4 font-medium">التقدم بحسب السلسلة</h2>
          {!d.bySeries.length ? <Empty text="لا سلاسل مركزية مفهرسة الحلقات بعد." /> : <Bars rows={d.bySeries.map((s) => ({ key: String(s.id), label: s.title, done: s.done, total: s.indexed, href: `/series/${s.id}` }))} />}
        </section>
        <section className={card} aria-label="التقدم بحسب الفترة">
          <h2 className="mb-4 font-medium">التقدم بحسب الفترة</h2>
          <Bars rows={d.byPeriod.map((p) => ({ key: String(p.year), label: digits(p.year), done: p.done, total: p.total, href: `/library?year=${p.year}` }))} />
        </section>
      </div>
    </>
  );
}

function Chart({ children }: { children: React.ReactElement }) {
  // Recharts draws LTR; axes are reversed/oriented above so time reads right-to-left.
  return <div dir="ltr" className="h-56 w-full"><ResponsiveContainer width="100%" height="100%">{children}</ResponsiveContainer></div>;
}

function Empty({ text }: { text: string }) {
  return <div className="grid h-40 place-items-center"><EmptyState title={text} /></div>;
}

function Tip({ active, payload, label, unit }: { active?: boolean; payload?: { value: number }[]; label?: string; unit: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-line bg-bg px-3 py-2 text-xs shadow-lift" dir="rtl">
      <p className="text-muted">{label ? longDate(label) : ""}</p>
      <p className="num font-medium">{digits(payload[0].value)} {unit}</p>
    </div>
  );
}

function Bars({ rows }: { rows: { key: string; label: string; done: number; total: number; href: string }[] }) {
  return (
    <ul className="grid gap-3">
      {rows.map((r) => (
        <li key={r.key}>
          <Link href={r.href} className="grid gap-1.5">
            <span className="flex justify-between gap-3 text-sm"><span className="truncate">{r.label}</span><span className="num shrink-0 text-muted">{digits(r.done)} من {digits(r.total)}</span></span>
            <span className="h-2 overflow-hidden rounded-full bg-black/8 dark:bg-white/10"><span className="block h-full rounded-full bg-primary-500 transition-all" style={{ width: `${pct(r.done, r.total)}%` }} /></span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
