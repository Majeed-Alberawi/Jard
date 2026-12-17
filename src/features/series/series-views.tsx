"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { BookOpen, ExternalLink, Star } from "lucide-react";
import type { SeriesCard, SeriesDetail } from "@/lib/types";
import { STATUS_LABELS } from "@/lib/types";
import { digits, minutes } from "@/lib/format";
import { pct } from "@/lib/stats";
import { Badge, EmptyState, ErrorState, Skeleton } from "@/components/ui/misc";

async function get<T>(u: string): Promise<T> {
  const r = await fetch(u);
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
}

function Bar({ value, label }: { value: number; label: string }) {
  return (
    <div className="h-1.5 overflow-hidden rounded-full bg-black/8 dark:bg-white/10" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <div className="h-full rounded-full bg-primary-500 transition-all" style={{ width: `${value}%` }} />
    </div>
  );
}

export function SeriesList() {
  const { data, isLoading, isError, refetch } = useQuery({ queryKey: ["series"], queryFn: () => get<SeriesCard[]>("/api/series") });
  return (
    <div className="grid gap-6">
      <header>
        <h1 className="text-3xl font-semibold">السلاسل المركزية</h1>
        <p className="mt-1 text-sm text-muted">السلاسل التي صنّفها صاحب القناة مركزية، بترتيب مقترح للبدء: الأساس أولاً.</p>
      </header>
      {isError ? <ErrorState onRetry={() => refetch()} /> : isLoading || !data ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-48" />)}</div>
      ) : !data.length ? <EmptyState title="لا سلاسل مركزية" /> : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((s) => (
            <li key={s.id}>
              <Link href={`/series/${s.id}`} className="group flex h-full flex-col gap-3 rounded-[12px] border border-line bg-stage p-5 shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift">
                <div className="flex items-start justify-between gap-2">
                  <span className="num grid size-7 place-items-center rounded-full bg-primary-500/12 text-xs font-medium text-primary-700 dark:text-primary-300" aria-label={`الترتيب المقترح ${digits(s.order)}`}>{digits(s.order)}</span>
                  <Star className="size-4 fill-amber-400 text-amber-500" aria-label="مركزية" />
                </div>
                <h2 className="flex-1 text-[15px] font-medium leading-relaxed">{s.title}</h2>
                <div className="flex flex-wrap gap-1.5">
                  {s.category && <Badge>{s.category}</Badge>}
                  {s.track && <Badge tone="primary">{s.track}</Badge>}
                </div>
                <div className="grid gap-1.5">
                  <Bar value={pct(s.done, s.indexed)} label={`تقدم ${s.title}`} />
                  <p className="num flex justify-between text-xs text-muted">
                    <span>{s.indexed ? `أُنجز ${digits(s.done)} من ${digits(s.indexed)} مفهرسة` : "لم تُفهرس حلقاتها بعد"}</span>
                    {s.totalVideos != null && <span>{digits(s.totalVideos)} في القائمة</span>}
                  </p>
                </div>
                {s.books.length > 0 && <p className="flex items-center gap-1.5 text-xs text-muted"><BookOpen className="size-3.5" aria-hidden />{s.books.map((b) => b.title).join("، ")}</p>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function SeriesDetailView({ id }: { id: number }) {
  const { data: s, isLoading, isError, error, refetch } = useQuery({ queryKey: ["series", id], queryFn: () => get<SeriesDetail>(`/api/series/${id}`) });
  if (isLoading) return <Skeleton className="h-64" />;
  if (isError && (error as Error).message === "404") return <EmptyState title="السلسلة غير موجودة" action={<Link href="/series" className="text-primary-700 underline">العودة للسلاسل</Link>} />;
  if (isError || !s) return <ErrorState onRetry={() => refetch()} />;
  return (
    <div className="grid gap-6">
      <Link href="/series" className="text-sm text-muted hover:text-fg">← السلاسل المركزية</Link>
      <header className="grid gap-2">
        <h1 className="text-2xl font-semibold leading-snug md:text-3xl">{s.title}</h1>
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
          {s.category && <Badge>{s.category}</Badge>}
          {s.track && <Badge tone="primary">{s.track}</Badge>}
          {s.playlistUrl && <a href={s.playlistUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-primary-700 dark:text-primary-300"><ExternalLink className="size-3.5" aria-hidden />قائمة التشغيل</a>}
        </div>
        {s.note && <p className="text-sm leading-relaxed text-muted">{s.note}</p>}
        <div className="mt-2 max-w-md"><Bar value={pct(s.done, s.indexed)} label="تقدم السلسلة" /></div>
        <p className="num text-xs text-muted">{s.indexed ? `أُنجز ${digits(s.done)} من ${digits(s.indexed)} حلقة مفهرسة` : "لم تُفهرس حلقات هذه السلسلة بعد"}{s.totalVideos != null && ` · ${digits(s.totalVideos)} في القائمة الكاملة`}</p>
      </header>

      {s.books.length > 0 && (
        <section aria-label="الكتب المرتبطة" className="flex flex-wrap items-center gap-2 text-sm">
          <BookOpen className="size-4 text-muted" aria-hidden />
          {s.books.map((b) => <Link key={b.id} href={`/books#book-${b.id}`} className="rounded-[12px] border border-line px-3 py-1 hover:bg-black/4">{b.title}</Link>)}
        </section>
      )}

      <section aria-label="الحلقات بترتيب التدريس">
        <h2 className="mb-3 text-lg font-medium">الحلقات بترتيب التدريس</h2>
        {!s.episodes.length ? <EmptyState title="لا حلقات مفهرسة" hint="تُفتح قائمة التشغيل على يوتيوب إلى أن تُفهرس هذه الحلقات." /> : (
          <ol className="overflow-hidden rounded-[12px] border border-line bg-stage">
            {s.episodes.map((v, i) => (
              <li key={v.id} className="border-b border-line last:border-0">
                <Link href={`/video/${v.id}`} className="flex items-center gap-3 px-4 py-3 transition hover:bg-black/[0.025] dark:hover:bg-white/[0.04]">
                  <span className="num w-7 shrink-0 text-center text-sm text-faint">{digits(i + 1)}</span>
                  <span className="min-w-0 flex-1 truncate">{v.title}</span>
                  <span className="num hidden text-sm text-muted sm:block">{minutes(v.durationMin)}</span>
                  <Badge tone={v.status === "done" ? "green" : v.status === "unsorted" ? "neutral" : "amber"}>{STATUS_LABELS[v.status]}</Badge>
                </Link>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
