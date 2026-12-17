"use client";

import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, ExternalLink, Star } from "lucide-react";
import { digits, minutes } from "@/lib/format";
import { Badge, EmptyState, ErrorState, Skeleton } from "@/components/ui/misc";
import { VideoPlayer } from "@/features/player/video-player";
import { useVideo } from "./queries";
import { FinishPrompt, Notes, StudyPanel } from "./study-panel";
import { usePlayer } from "@/features/player/store";
import { useState } from "react";

export function VideoPage({ id }: { id: number }) {
  const { data: v, isLoading, isError, error, refetch } = useVideo(id);
  const ended = usePlayer((s) => s.ended);
  const [dismissed, setDismissed] = useState<number | null>(null);

  if (isLoading)
    return (
      <div className="grid gap-4 lg:grid-cols-[1fr_22rem]" aria-busy="true">
        <Skeleton className="aspect-video rounded-[12px]" />
        <Skeleton className="h-80 rounded-[12px]" />
      </div>
    );
  if (isError && String((error as Error)?.message) === "404")
    return <EmptyState title="الفيديو غير موجود" action={<Link className="text-primary-700 underline" href="/library">العودة للمكتبة</Link>} />;
  if (isError || !v) return <ErrorState onRetry={() => refetch()} />;

  return (
    <div className="grid gap-5">
      <nav aria-label="مسار التنقل" className="flex items-center gap-2 text-sm text-muted">
        <Link href="/library" className="flex items-center gap-1 hover:text-fg"><ArrowRight className="size-4 rtl:rotate-0" aria-hidden />المكتبة</Link>
      </nav>

      <header className="grid gap-2">
        <h1 className="text-2xl font-semibold leading-snug md:text-3xl">
          {v.isCentral && <Star className="me-2 inline size-6 fill-amber-400 text-amber-500" aria-label="مركزية" />}
          {v.title}
        </h1>
        {v.seriesTitle && <p className="text-sm text-muted">{v.seriesTitle}{v.episodeLabel ? ` · ${v.episodeLabel}` : ""}</p>}
      </header>

      <div className="grid items-start gap-5 lg:grid-cols-[1fr_22rem]">
        <div className="grid gap-5">
          <VideoPlayer key={v.id} videoId={v.id} youtubeId={v.youtubeId} title={v.title} startSec={v.positionSec} />
          {ended && v.status !== "done" && dismissed !== v.id && <FinishPrompt v={v} onClose={() => setDismissed(v.id)} />}
          <Notes videoId={v.id} />
        </div>

        <aside className="glass-strong grid gap-4 rounded-[12px] p-5" aria-label="تفاصيل الفيديو">
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
            <Row k="المدة"><span className="num">{minutes(v.durationMin)}</span></Row>
            <Row k="تاريخ النشر"><span className="num">{v.publishedAt ? digits(v.publishedAt) : "—"}</span></Row>
            <Row k="السنة التقريبية"><span className="num">{v.approxYear ? digits(v.approxYear) : "—"}</span></Row>
            <Row k="الأهمية المقترحة">{v.importance ?? "—"}</Row>
            <Row k="المرحلة"><span className="num">{v.stage ? digits(v.stage) : "—"}</span></Row>
          </dl>
          {v.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">{v.tags.map((t) => <Badge key={t}>{t}</Badge>)}</div>
          )}
          {v.note && <p className="rounded-[12px] bg-black/4 p-3 text-sm leading-relaxed text-muted dark:bg-white/6">{v.note}</p>}
          <StudyPanel v={v} />
          <a href={v.watchUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-sm text-primary-700 dark:text-primary-300">
            <ExternalLink className="size-4" aria-hidden />افتح في يوتيوب
          </a>
          <div className="flex justify-between border-t border-line pt-3 text-sm">
            {v.prevId ? <Link href={`/video/${v.prevId}`} className="flex items-center gap-1 text-muted hover:text-fg"><ChevronRight className="size-4" aria-hidden />السابق</Link> : <span />}
            {v.nextId ? <Link href={`/video/${v.nextId}`} className="flex items-center gap-1 text-muted hover:text-fg">التالي<ChevronLeft className="size-4" aria-hidden /></Link> : <span />}
          </div>
        </aside>
      </div>
    </div>
  );
}

function Row({ k, children }: { k: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-0.5">
      <dt className="text-xs text-faint">{k}</dt>
      <dd>{children}</dd>
    </div>
  );
}
