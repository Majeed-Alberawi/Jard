"use client";

import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Flame, Minus, Play, Plus, Repeat, Target, Trophy, CalendarDays, ArrowLeft } from "lucide-react";
import { clock, digits, minutes } from "@/lib/format";
import { pct } from "@/lib/stats";
import type { TodayData } from "@/lib/types";
import { cn } from "@/lib/cn";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/misc";

const useToday = () =>
  useQuery({
    queryKey: ["today"],
    queryFn: async () => {
      const r = await fetch("/api/today");
      if (!r.ok) throw new Error(String(r.status));
      return (await r.json()) as TodayData;
    },
    staleTime: 0,
  });

function useGoal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (dailyGoalMin: number) => {
      const r = await fetch("/api/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ dailyGoalMin }) });
      if (!r.ok) throw new Error(String(r.status));
    },
    onMutate: async (g) => {
      await qc.cancelQueries({ queryKey: ["today"] });
      const prev = qc.getQueryData<TodayData>(["today"]);
      if (prev) qc.setQueryData(["today"], { ...prev, goalMin: g });
      return { prev };
    },
    onError: (_e, _g, c) => c?.prev && qc.setQueryData(["today"], c.prev),
    onSettled: () => qc.invalidateQueries({ queryKey: ["today"] }),
  });
}

const card = "rounded-[12px] border border-line bg-stage p-5";

export function TodayView() {
  const { data, isLoading, isError, refetch } = useToday();
  return (
    <div className="grid gap-6">
      <h1 className="text-3xl font-semibold">اليوم</h1>
      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : isLoading || !data ? (
        <div className="grid gap-4 md:grid-cols-2" aria-busy="true">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-44" />)}</div>
      ) : (
        <Content d={data} />
      )}
    </div>
  );
}

function Content({ d }: { d: TodayData }) {
  const goal = useGoal();
  const todayMin = d.todaySec / 60;
  const goalPct = pct(todayMin, d.goalMin);
  const vPct = pct(d.progress.videosDone, d.progress.videosTotal);
  const mPct = pct(d.progress.minDone, d.progress.minTotal);

  return (
    <>
      <div className="grid gap-4 md:grid-cols-2">
        <Resume d={d} />
        <section className={card} aria-label="هدف اليوم">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-medium"><Target className="size-4 text-primary-600" aria-hidden />هدف اليوم</h2>
            <div className="flex items-center gap-1" role="group" aria-label="تعديل الهدف بالدقائق">
              <button onClick={() => goal.mutate(Math.max(5, d.goalMin - 5))} aria-label="إنقاص ٥ دقائق" className="grid size-8 place-items-center rounded-[12px] border border-line hover:bg-black/5"><Minus className="size-4" /></button>
              <span className="num min-w-14 text-center text-sm">{digits(d.goalMin)} د</span>
              <button onClick={() => goal.mutate(Math.min(600, d.goalMin + 5))} aria-label="زيادة ٥ دقائق" className="grid size-8 place-items-center rounded-[12px] border border-line hover:bg-black/5"><Plus className="size-4" /></button>
            </div>
          </div>
          <p className="num font-display text-4xl font-medium">{digits(Math.floor(todayMin))}<span className="text-lg text-muted"> من {digits(d.goalMin)} د</span></p>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-black/8 dark:bg-white/10" role="progressbar" aria-valuenow={goalPct} aria-valuemin={0} aria-valuemax={100} aria-label="التقدّم نحو هدف اليوم">
            <div className="h-full rounded-full bg-primary-500 transition-all duration-500" style={{ width: `${goalPct}%` }} />
          </div>
          <p className="mt-3 flex items-center gap-2 text-sm text-muted">
            <Repeat className="size-4" aria-hidden />
            {d.reviewsDue ? <Link href="/review" className="text-primary-700 underline-offset-2 hover:underline dark:text-primary-300"><b className="num">{digits(d.reviewsDue)}</b> مراجعة مستحقة اليوم</Link> : "لا مراجعات مستحقة"}
          </p>
        </section>
      </div>

      <div className="grid gap-4 md:grid-cols-[18rem_1fr]">
        <section className={cn(card, "grid justify-items-center gap-4")} aria-label="التقدم الكلي">
          <Ring value={vPct} label="من الفيديوهات" />
          <dl className="grid w-full gap-2 text-sm">
            <div className="flex justify-between"><dt className="text-muted">الفيديوهات</dt><dd className="num">{digits(d.progress.videosDone)} من {digits(d.progress.videosTotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">الدقائق ({digits(mPct)}٪)</dt><dd className="num">{minutes(d.progress.minDone)} من {minutes(d.progress.minTotal)}</dd></div>
          </dl>
        </section>

        <section className={card} aria-label="التقدم بحسب الفترة">
          <h2 className="mb-4 font-medium">التقدم بحسب الفترة</h2>
          <ul className="grid gap-3">
            {d.periods.map((p) => (
              <li key={p.year}>
                <Link href={`/library?year=${p.year}`} className="group grid gap-1.5">
                  <span className="flex justify-between text-sm"><span className="num">{digits(p.year)}</span><span className="num text-muted">{digits(p.done)} من {digits(p.total)}</span></span>
                  <span className="h-2 overflow-hidden rounded-full bg-black/8 dark:bg-white/10"><span className="block h-full rounded-full bg-primary-500 transition-all" style={{ width: `${pct(p.done, p.total)}%` }} /></span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className={card} aria-label="الاستمرارية">
        <div className="mb-5 grid grid-cols-3 gap-3 text-center">
          <Stat icon={<Flame className="size-4 text-orange-500" />} v={d.streaks.current} k="أيام متتالية" />
          <Stat icon={<Trophy className="size-4 text-amber-500" />} v={d.streaks.longest} k="أطول سلسلة" />
          <Stat icon={<CalendarDays className="size-4 text-primary-600" />} v={d.streaks.total} k="أيام الدراسة" />
        </div>
        <Heatmap days={d.heatmap} activeMin={d.activeDayMin} />
        <p className="mt-3 text-xs text-faint">يُحسب اليوم نشطاً عند {digits(d.activeDayMin)} دقائق دراسة فعلية، بتوقيت {d.timeZone}.</p>
      </section>
    </>
  );
}

function Resume({ d }: { d: TodayData }) {
  const { last, next } = d;
  if (!last && !next)
    return <EmptyState title="لم تبدأ بعد" hint="افتح أي فيديو من المكتبة وسيُحفظ موضعك هنا." action={<Link href="/library" className="rounded-[12px] bg-fg px-4 py-2 text-sm text-bg">اذهب إلى المكتبة</Link>} />;
  return (
    <section className={cn(card, "grid content-between gap-4")} aria-label="أكمل من حيث توقفت">
      {last ? (
        <div className="grid gap-2">
          <p className="text-sm text-muted">أكمل من حيث توقفت</p>
          <h2 className="line-clamp-2 text-lg font-medium leading-snug">{last.title}</h2>
          <p className="num text-sm text-muted">عند {clock(last.positionSec)} من {minutes(last.durationMin)}</p>
          <Link href={`/video/${last.id}`} className="mt-1 flex h-11 w-fit items-center gap-2 rounded-[12px] bg-primary-600 px-5 text-sm text-white transition hover:bg-primary-700 active:scale-[0.97]"><Play className="size-4 fill-current" aria-hidden />استئناف</Link>
        </div>
      ) : <p className="text-sm text-muted">ابدأ بالفيديو المقترح</p>}
      {next && next.id !== last?.id && (
        <Link href={`/video/${next.id}`} className="group flex items-center justify-between gap-3 border-t border-line pt-3 text-sm">
          <span className="grid gap-0.5"><span className="text-xs text-faint">المقترح التالي</span><span className="line-clamp-1">{next.title}</span></span>
          <ArrowLeft className="size-4 shrink-0 text-muted transition group-hover:-translate-x-1" aria-hidden />
        </Link>
      )}
    </section>
  );
}

function Stat({ icon, v, k }: { icon: React.ReactNode; v: number; k: string }) {
  return (
    <div className="grid justify-items-center gap-1">
      <span className="flex items-center gap-1.5">{icon}<b className="num font-display text-2xl font-medium">{digits(v)}</b></span>
      <span className="text-xs text-muted">{k}</span>
    </div>
  );
}

function Ring({ value, label }: { value: number; label: string }) {
  const r = 52, c = 2 * Math.PI * r;
  return (
    <div className="relative size-36" role="img" aria-label={`${digits(value)}٪ ${label}`}>
      <svg viewBox="0 0 120 120" className="size-full -rotate-90">
        <circle cx="60" cy="60" r={r} fill="none" strokeWidth="10" className="stroke-black/8 dark:stroke-white/10" />
        <circle cx="60" cy="60" r={r} fill="none" strokeWidth="10" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - value / 100)} className="stroke-primary-500 transition-all duration-700" />
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center">
        <b className="num font-display text-3xl font-medium">{digits(value)}٪</b>
        <span className="text-[11px] text-muted">{label}</span>
      </div>
    </div>
  );
}

function Heatmap({ days, activeMin }: { days: { date: string; seconds: number }[]; activeMin: number }) {
  // Pad so the first column starts on Saturday (rows = Sat..Fri), matching the Arabic week.
  const first = new Date(`${days[0].date}T00:00:00Z`).getUTCDay(); // 0=Sun
  const pad = (first + 1) % 7;
  const cells: ({ date: string; seconds: number } | null)[] = [...Array(pad).fill(null), ...days];
  const level = (s: number) => (s <= 0 ? 0 : s < activeMin * 60 ? 1 : s < activeMin * 60 * 3 ? 2 : s < activeMin * 60 * 6 ? 3 : 4);
  const tone = ["bg-black/6 dark:bg-white/8", "bg-primary-200 dark:bg-primary-900", "bg-primary-300 dark:bg-primary-800", "bg-primary-500", "bg-primary-700"];
  return (
    <div className="overflow-x-auto pb-1" dir="ltr">
      <div className="grid grid-flow-col grid-rows-7 gap-1" role="img" aria-label="خريطة النشاط لآخر ١٧ أسبوعاً" style={{ gridAutoColumns: "minmax(0.875rem, 1fr)", minWidth: "max-content" }}>
        {cells.map((c, i) => (
          <div key={i} title={c ? `${c.date}: ${Math.round(c.seconds / 60)} د` : undefined} className={cn("aspect-square w-full rounded-[3px]", c ? tone[level(c.seconds)] : "opacity-0")} />
        ))}
      </div>
    </div>
  );
}
