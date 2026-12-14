"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, ListPlus, Play, Star, Zap } from "lucide-react";
import type { VideoRow } from "@/lib/types";
import { digits, minutes } from "@/lib/format";
import { cn } from "@/lib/cn";
import { Badge, EmptyState, ErrorState, Skeleton } from "@/components/ui/misc";
import { importanceScore } from "./score";
import { useQueue } from "./queue";

const PRESETS = [5, 10, 15, 30, 60];

export function ListeningView() {
  const [max, setMax] = useState<number | null>(null);
  const qc = useQueryClient();
  const enqueue = useQueue((s) => s.enqueue);
  const queued = useQueue((s) => s.items);
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["listening", max],
    queryFn: async () => {
      const r = await fetch(`/api/listening${max ? `?maxMin=${max}` : ""}`);
      if (!r.ok) throw new Error(String(r.status));
      return (await r.json()) as VideoRow[];
    },
    placeholderData: (p) => p,
  });

  const patch = useMutation({
    mutationFn: async ({ id, body }: { id: number; body: object }) => {
      const r = await fetch(`/api/videos/${id}/state`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (!r.ok) throw new Error(String(r.status));
    },
    // Optimistic: the row leaves the list at once (done or promoted), rolled back on failure.
    onMutate: async ({ id }) => {
      await qc.cancelQueries({ queryKey: ["listening"] });
      const snaps = qc.getQueriesData<VideoRow[]>({ queryKey: ["listening"] });
      qc.setQueriesData<VideoRow[]>({ queryKey: ["listening"] }, (old) => old?.filter((v) => v.id !== id));
      return { snaps };
    },
    onError: (_e, _v, ctx) => ctx?.snaps.forEach(([k, d]) => qc.setQueryData(k, d)),
    onSettled: () => { void qc.invalidateQueries({ queryKey: ["listening"] }); void qc.invalidateQueries({ queryKey: ["today"] }); },
  });

  const total = data?.reduce((s, v) => s + (v.durationMin ?? 0), 0) ?? 0;
  const addAll = () => data?.forEach((v) => enqueue(v));

  return (
    <div className="grid gap-6 pb-24">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold">قائمة الاستماع</h1>
          <p className="mt-1 text-sm text-muted num">{data ? `${digits(data.length)} مقطعاً · ${minutes(total)}` : "…"} · مرتبة بالأهمية ثم بالأقصر</p>
        </div>
        {!!data?.length && <button onClick={addAll} className="flex h-10 items-center gap-2 rounded-full border border-line px-4 text-sm hover:bg-black/4"><ListPlus className="size-4" aria-hidden />أضف الكل إلى القائمة</button>}
      </header>

      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="الوقت المتاح">
        <span className="text-sm text-muted">لدي</span>
        {PRESETS.map((m) => (
          <button key={m} aria-pressed={max === m} onClick={() => setMax(max === m ? null : m)} className={cn("num h-9 rounded-full border px-4 text-sm transition", max === m ? "border-primary-600 bg-primary-600 text-white" : "border-line text-muted hover:text-fg")}>
            {digits(m)} د
          </button>
        ))}
        {max && <button onClick={() => setMax(null)} className="text-sm text-primary-700 dark:text-primary-300">الكل</button>}
      </div>

      {isError ? <ErrorState onRetry={() => refetch()} /> : isLoading || !data ? (
        <div className="grid gap-2" aria-busy="true">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-16" />)}</div>
      ) : !data.length ? (
        <EmptyState title={max ? `لا مقاطع تتسع في ${digits(max)} دقائق` : "لا شيء للاستماع الآن"} hint={max ? "جرّب وقتاً أطول." : "أنجزتَ كل مقاطع الاستماع."} />
      ) : (
        <ul className="overflow-hidden rounded-[12px] border border-line bg-stage">
          {data.map((v) => {
            const inQ = queued.some((q) => q.id === v.id);
            const score = importanceScore(v);
            return (
              <li key={v.id} className="flex items-center gap-3 border-b border-line px-4 py-3 last:border-0">
                <button onClick={() => enqueue(v, true)} aria-label={`شغّل ${v.title}`} className="grid size-10 shrink-0 place-items-center rounded-full bg-primary-600 text-white transition active:scale-95 hover:bg-primary-700"><Play className="size-4 fill-current" /></button>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px]">{v.title}</p>
                  <p className="num mt-0.5 flex items-center gap-2 text-xs text-muted">
                    <span>{minutes(v.durationMin)}</span>
                    <span className="flex items-center gap-0.5" aria-label={`الأهمية ${digits(score)} من ٥`}><Star className="size-3 fill-amber-400 text-amber-500" aria-hidden />{digits(score)}</span>
                    {v.positionSec > 0 && <Badge tone="amber">بدأتَ</Badge>}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-0.5">
                  <IconBtn label={inQ ? "في القائمة" : "أضف إلى القائمة"} onClick={() => enqueue(v)} disabled={inQ}><ListPlus className="size-[18px]" /></IconBtn>
                  <IconBtn label="تم الاستماع" onClick={() => patch.mutate({ id: v.id, body: { status: "done" } })}><Check className="size-[18px]" /></IconBtn>
                  <IconBtn label="رقِّه إلى مسار التركيز" onClick={() => patch.mutate({ id: v.id, body: { trackOverride: 1, status: "assigned" } })}><Zap className="size-[18px]" /></IconBtn>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function IconBtn({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <button onClick={onClick} disabled={disabled} aria-label={label} title={label} className="grid size-9 place-items-center rounded-full text-muted transition enabled:hover:bg-black/5 enabled:hover:text-fg disabled:opacity-40 dark:enabled:hover:bg-white/8">
      {children}
    </button>
  );
}
