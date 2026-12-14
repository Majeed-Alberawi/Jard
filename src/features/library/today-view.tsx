"use client";

import Link from "next/link";
import { Play } from "lucide-react";
import { clock, minutes } from "@/lib/format";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/misc";
import { useLastOpened } from "./queries";

export function TodayView() {
  const { data, isLoading, isError, refetch } = useLastOpened();
  return (
    <div className="grid gap-6">
      <h1 className="text-3xl font-semibold">اليوم</h1>
      {isLoading ? (
        <Skeleton className="h-40 rounded-[24px]" />
      ) : isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : data?.last ? (
        <section className="glass-strong grid gap-4 rounded-[24px] p-6" aria-label="أكمل من حيث توقفت">
          <p className="text-sm text-muted">أكمل من حيث توقفت</p>
          <h2 className="text-xl font-medium leading-snug">{data.last.title}</h2>
          <p className="text-sm text-muted num">توقفتَ عند {clock(data.last.positionSec)} من {minutes(data.last.durationMin)}</p>
          <Link href={`/video/${data.last.id}`} className="flex h-11 w-fit items-center gap-2 rounded-xl bg-primary-600 px-5 text-white shadow-soft transition hover:bg-primary-700 active:scale-[0.97]">
            <Play className="size-4 fill-current" aria-hidden />استئناف
          </Link>
        </section>
      ) : (
        <EmptyState
          title="لم تبدأ بعد"
          hint="افتح أي فيديو من المكتبة وسيُحفظ موضعك تلقائياً هنا."
          action={<Link href="/library" className="rounded-xl bg-primary-600 px-4 py-2 text-sm text-white">اذهب إلى المكتبة</Link>}
        />
      )}
      <p className="text-xs text-faint">التقدّم والسلاسل اليومية والمراجعات تأتي في المرحلة الثانية.</p>
    </div>
  );
}
