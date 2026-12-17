"use client";

import Link from "next/link";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Eye, ExternalLink, RotateCcw } from "lucide-react";
import { digits } from "@/lib/format";
import { Badge, EmptyState, ErrorState, Skeleton } from "@/components/ui/misc";
import type { ReviewItem } from "@/server/repo/review";

interface Data { due: ReviewItem[]; upcoming: ReviewItem[] }

const dayLabel = (iso: string) =>
  new Intl.DateTimeFormat("ar", { weekday: "long", day: "numeric", month: "long", numberingSystem: "latn" }).format(new Date(iso));

export function ReviewView() {
  const qc = useQueryClient();
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["reviews"],
    queryFn: async () => {
      const r = await fetch("/api/reviews");
      if (!r.ok) throw new Error(String(r.status));
      return (await r.json()) as Data;
    },
  });

  const answer = useMutation({
    mutationFn: async ({ id, remembered }: { id: number; remembered: boolean }) => {
      const r = await fetch(`/api/reviews/${id}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ remembered }) });
      if (!r.ok) throw new Error(String(r.status));
    },
    // Optimistic: the card leaves the due list immediately; the refetch brings the rescheduled item into "upcoming".
    onMutate: async ({ id }) => {
      await qc.cancelQueries({ queryKey: ["reviews"] });
      const prev = qc.getQueryData<Data>(["reviews"]);
      if (prev) qc.setQueryData<Data>(["reviews"], { ...prev, due: prev.due.filter((r) => r.id !== id) });
      return { prev };
    },
    onError: (_e, _v, c) => c?.prev && qc.setQueryData(["reviews"], c.prev),
    onSettled: () => { void qc.invalidateQueries({ queryKey: ["reviews"] }); void qc.invalidateQueries({ queryKey: ["today"] }); },
  });

  const groups = new Map<string, ReviewItem[]>();
  data?.upcoming.forEach((r) => { const k = dayLabel(r.dueAt); groups.set(k, [...(groups.get(k) ?? []), r]); });

  return (
    <div className="grid gap-8">
      <header>
        <h1 className="text-3xl font-semibold">المراجعة</h1>
        <p className="mt-1 text-sm text-muted">تكرار متباعد على ١ ثم ٧ ثم ٣٠ ثم ٩٠ يوماً. تذكّر الفكرة أولاً ثم اكشفها.</p>
      </header>

      {isError ? <ErrorState onRetry={() => refetch()} /> : isLoading || !data ? (
        <div className="grid gap-3" aria-busy="true">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-36" />)}</div>
      ) : (
        <>
          <section aria-label="مستحقة اليوم" className="grid gap-3">
            <h2 className="text-lg font-medium">مستحقة اليوم <span className="num text-muted">({digits(data.due.length)})</span></h2>
            {!data.due.length ? (
              <EmptyState title="لا مراجعات مستحقة" hint="علّم فيديو «للتكرار» من صفحته لتظهر مراجعته هنا بعد يوم." />
            ) : (
              <ul className="grid gap-3">{data.due.map((r) => <li key={r.id}><DueCard r={r} onAnswer={(remembered) => answer.mutate({ id: r.id, remembered })} /></li>)}</ul>
            )}
          </section>

          {data.upcoming.length > 0 && (
            <section aria-label="القادمة" className="grid gap-3">
              <h2 className="text-lg font-medium">القادمة</h2>
              {[...groups].map(([day, items]) => (
                <div key={day} className="grid gap-1.5">
                  <h3 className="text-xs text-faint">{day}</h3>
                  <ul className="overflow-hidden rounded-[12px] border border-line bg-stage">
                    {items.map((r) => (
                      <li key={r.id} className="border-b border-line last:border-0">
                        <Link href={`/video/${r.videoId}`} className="flex items-center gap-3 px-4 py-3 text-sm transition hover:bg-black/[0.025]">
                          <span className="min-w-0 flex-1 truncate">{r.title}</span>
                          <Badge>بعد {digits(r.intervalDays)} {r.intervalDays === 1 ? "يوم" : "يوماً"}</Badge>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>
          )}
        </>
      )}
    </div>
  );
}

function DueCard({ r, onAnswer }: { r: ReviewItem; onAnswer: (remembered: boolean) => void }) {
  const [shown, setShown] = useState(false);
  return (
    <article className="grid gap-4 rounded-[12px] border border-line bg-stage p-5 shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-medium leading-snug">{r.title}</h3>
          {r.seriesTitle && <p className="mt-0.5 truncate text-xs text-faint">{r.seriesTitle}</p>}
        </div>
        <Badge tone="primary">الجولة {digits(r.reviewCount + 1)} · {digits(r.intervalDays)}ي</Badge>
      </div>

      <div className="rounded-[12px] bg-black/[0.03] p-4 text-sm leading-relaxed dark:bg-white/5">
        {shown ? (
          r.coreIdea ? <p>{r.coreIdea}</p> : <p className="text-muted">لم تُسجَّل فكرة محركة لهذا الفيديو. افتحه وأضفها.</p>
        ) : (
          <button onClick={() => setShown(true)} className="flex items-center gap-2 text-primary-700 dark:text-primary-300"><Eye className="size-4" aria-hidden />ما الفكرة المحركة؟ تذكّرها ثم اكشف</button>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href={`/video/${r.videoId}`} className="flex items-center gap-1.5 text-sm text-muted hover:text-fg">
          <ExternalLink className="size-4" aria-hidden />افتح الفيديو{r.noteCount > 0 && <span className="num"> · {digits(r.noteCount)} ملاحظات</span>}
        </Link>
        <div className="flex gap-2">
          <button onClick={() => onAnswer(false)} className="flex h-10 items-center gap-1.5 rounded-[12px] border border-line px-4 text-sm text-muted transition hover:text-fg"><RotateCcw className="size-4" aria-hidden />لم أتذكر</button>
          <button onClick={() => onAnswer(true)} className="flex h-10 items-center gap-1.5 rounded-[12px] bg-primary-600 px-5 text-sm text-white transition hover:bg-primary-700 active:scale-95"><Check className="size-4" aria-hidden />تذكّرت</button>
        </div>
      </div>
    </article>
  );
}
