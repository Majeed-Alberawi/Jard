"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  ExternalLink,
  Search,
  SlidersHorizontal,
  Star,
  X,
  Repeat,
} from "lucide-react";
import { motion } from "framer-motion";
import { parseFilters, toQuery } from "@/lib/api";
import {
  STATUS_LABELS,
  type VideoFilters,
  type VideoRow,
  type VideoStatus,
} from "@/lib/types";
import { digits, minutes } from "@/lib/format";
import { cn } from "@/lib/cn";
import { Badge, EmptyState, ErrorState, Skeleton } from "@/components/ui/misc";
import { DataTable, type Column } from "@/components/data-table/data-table";
import { VideoPlayer } from "@/features/player/video-player";
import { useFilterOptions, useVideo, useVideos } from "./queries";
import { SavedViews } from "./saved-views";

const STATUS_TONE: Record<
  VideoStatus,
  "neutral" | "primary" | "amber" | "green"
> = {
  unsorted: "neutral",
  assigned: "primary",
  in_progress: "amber",
  done: "green",
  to_repeat: "primary",
};

const selectCls =
  "h-10 w-full rounded-[12px] border border-line bg-glass-strong px-3 text-sm text-fg outline-none transition focus-visible:border-primary-500";

function Select({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string | number | undefined;
  onChange: (v: string) => void;
  children: React.ReactNode;
}) {
  return (
    <label className="grid gap-1 text-xs text-muted">
      {label}
      <select
        className={selectCls}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
      >
        {children}
      </select>
    </label>
  );
}

export function LibraryView({
  lessonsOnly = false,
}: {
  lessonsOnly?: boolean;
}) {
  const router = useRouter();
  const path = usePathname();
  const sp = useSearchParams();
  const filters = useMemo(
    () => parseFilters(new URLSearchParams(sp.toString())),
    [sp],
  );
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState(filters.q ?? "");

  const set = (patch: Partial<VideoFilters>) => {
    const next = { ...filters, ...patch } as Record<string, unknown>;
    for (const k of Object.keys(next))
      if (
        next[k] === undefined ||
        next[k] === "" ||
        next[k] === false ||
        Number.isNaN(next[k])
      )
        delete next[k];
    const qs = toQuery(next as VideoFilters);
    router.replace(qs ? `${path}?${qs}` : path, { scroll: false });
  };

  // Debounced search -> URL.
  useEffect(() => {
    const t = setTimeout(
      () => q !== (filters.q ?? "") && set({ q: q || undefined }),
      250,
    );
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const opts = useFilterOptions().data;
  const query = useMemo(
    () => (lessonsOnly ? { ...filters, noListen: true } : filters),
    [filters, lessonsOnly],
  );
  const { data, isLoading, isError, refetch, isFetching } = useVideos(query);
  // Lessons page: a player on top, loaded with the first lesson of the list until the user picks another.
  const [pickedId, setPickedId] = useState<number | null>(null);
  const activeId = lessonsOnly ? (pickedId ?? data?.[0]?.id ?? null) : null;
  const pick = (v: VideoRow) => {
    setPickedId(v.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const num = (v: string) => (v === "" ? undefined : Number(v));
  const active = Object.entries(filters).filter(
    ([k, v]) => k !== "q" && k !== "scope" && v,
  ).length;

  return (
    <div className="grid gap-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold">
            {lessonsOnly ? "الدروس" : "المكتبة"}
          </h1>
          <p className="mt-1 text-sm text-muted num">
            {data
              ? `${digits(data.length)} ${lessonsOnly ? "درساً" : "فيديو"}`
              : "…"}
            {data &&
              data.length > 0 &&
              ` · ${minutes(data.reduce((s, v) => s + (v.durationMin ?? 0), 0))}`}
          </p>
        </div>
      </header>

      {lessonsOnly && activeId != null && <LessonPlayer id={activeId} />}

      <SavedViews
        current={toQuery(filters)}
        onApply={(qs) => {
          setQ(new URLSearchParams(qs).get("q") ?? "");
          router.replace(qs ? `${path}?${qs}` : path, { scroll: false });
        }}
      />

      <div
        role="group"
        aria-label="عرض الدروس"
        className="flex w-fit gap-1 rounded-[12px] border border-line p-1"
      >
        {(
          [
            [undefined, "الكل"],
            ["todo", "المتبقية"],
            ["done", "المنتهية"],
          ] as const
        ).map(([k, label]) => (
          <button
            key={label}
            aria-pressed={filters.scope === k}
            onClick={() => set({ scope: k })}
            className={cn(
              "h-9 rounded-[9px] px-4 text-sm transition",
              filters.scope === k
                ? "bg-primary-600 text-white"
                : "text-muted hover:text-fg",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 rounded-[12px] border border-line bg-stage p-3 md:p-4">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute inset-y-0 start-3 my-auto size-[18px] text-faint"
              aria-hidden
            />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="ابحث في العناوين والملاحظات…"
              aria-label="بحث نصي"
              className="h-11 w-full rounded-[12px] border border-line bg-glass-strong ps-10 pe-3 text-[15px] outline-none transition placeholder:text-faint focus-visible:border-primary-500"
            />
          </div>
          <button
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            className="glass relative flex h-11 items-center gap-2 rounded-[12px] px-4 text-sm"
          >
            <SlidersHorizontal className="size-[18px]" aria-hidden />
            <span className="hidden sm:inline">تصفية</span>
            {active > 0 && (
              <span className="grid size-5 place-items-center rounded-full bg-primary-600 text-[11px] text-white num">
                {digits(active)}
              </span>
            )}
          </button>
        </div>

        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
            className="grid gap-3"
          >
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <Select
                label="المسار"
                value={filters.track}
                onChange={(v) => set({ track: num(v) })}
              >
                <option value="">الكل</option>
                {opts?.tracks.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </Select>
              <Select
                label="الحالة"
                value={filters.status}
                onChange={(v) =>
                  set({ status: (v || undefined) as VideoStatus | undefined })
                }
              >
                <option value="">الكل</option>
                {(Object.keys(STATUS_LABELS) as VideoStatus[]).map((s) => (
                  <option key={s} value={s}>
                    {STATUS_LABELS[s]}
                  </option>
                ))}
              </Select>
              <Select
                label="الأهمية (١–٥)"
                value={filters.importance}
                onChange={(v) => set({ importance: num(v) })}
              >
                <option value="">الكل</option>
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {digits(n)} ★
                  </option>
                ))}
              </Select>
              <Select
                label="الفترة (السنة)"
                value={filters.year}
                onChange={(v) => set({ year: num(v) })}
              >
                <option value="">كل السنوات</option>
                {opts?.years.map((y) => (
                  <option key={y} value={y}>
                    {digits(y)}
                  </option>
                ))}
              </Select>
              <Select
                label="السلسلة"
                value={filters.series}
                onChange={(v) => set({ series: num(v) })}
              >
                <option value="">كل السلاسل</option>
                {opts?.series.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.isCentral ? "★ " : ""}
                    {s.title}
                  </option>
                ))}
              </Select>
              <Select
                label="الوسم"
                value={filters.tag}
                onChange={(v) => set({ tag: num(v) })}
              >
                <option value="">الكل</option>
                {opts?.tags.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </Select>
              <Select
                label="المدة"
                value={`${filters.minDur ?? ""}-${filters.maxDur ?? ""}`}
                onChange={(v) => {
                  const [a, b] = v.split("-");
                  set({ minDur: num(a), maxDur: num(b) });
                }}
              >
                <option value="-">أي مدة</option>
                <option value="-5">أقل من ٥ د</option>
                <option value="5-15">٥–١٥ د</option>
                <option value="15-45">١٥–٤٥ د</option>
                <option value="45-">أكثر من ٤٥ د</option>
              </Select>
              <div className="flex items-end gap-2">
                <Toggle
                  on={!!filters.central}
                  onClick={() => set({ central: !filters.central })}
                  icon={<Star className="size-4" />}
                >
                  مركزية
                </Toggle>
                <Toggle
                  on={!!filters.needsReview}
                  onClick={() => set({ needsReview: !filters.needsReview })}
                  icon={<Repeat className="size-4" />}
                >
                  تكرار
                </Toggle>
              </div>
            </div>
            {active > 0 && (
              <button
                onClick={() => {
                  setQ("");
                  router.replace(path);
                }}
                className="flex w-fit items-center gap-1 text-sm text-primary-700 dark:text-primary-300"
              >
                <X className="size-4" aria-hidden /> مسح كل المرشحات
              </button>
            )}
          </motion.div>
        )}
      </div>

      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : (
        <div
          className={cn(
            "transition-opacity",
            isFetching && !isLoading && "opacity-70",
          )}
        >
          <DataTable
            columns={COLUMNS}
            rows={data ?? []}
            rowId={(v) => v.id}
            rowHref={lessonsOnly ? undefined : (v) => `/video/${v.id}`}
            onRowSelect={lessonsOnly ? pick : undefined}
            selectedId={activeId}
            loading={isLoading}
            empty={
              <EmptyState
                title="لا نتائج"
                hint="جرّب تخفيف المرشحات أو تغيير كلمات البحث."
              />
            }
          />
        </div>
      )}
    </div>
  );
}

const COLUMNS: Column<VideoRow>[] = [
  {
    id: "title",
    header: "العنوان",
    alwaysVisible: true,
    primary: true,
    className: "min-w-[18rem] relative",
    sort: (v) => v.title,
    cell: (v) => (
      <span className="grid gap-0.5">
        <span className="flex items-center gap-1.5 leading-snug">
          {v.isCentral && (
            <Star
              className="size-4 shrink-0 fill-amber-400 text-amber-500"
              aria-label="مركزية"
            />
          )}
          {v.title}
        </span>
        {v.seriesTitle && (
          <span className="text-xs text-faint">
            {v.seriesTitle}
            {v.episodeLabel ? ` · ${v.episodeLabel}` : ""}
          </span>
        )}
        <Progress v={v} />
      </span>
    ),
  },
  {
    id: "track",
    header: "المسار",
    sort: (v) => v.track,
    cell: (v) => <span className="text-muted">{v.track ?? "—"}</span>,
  },
  {
    id: "status",
    header: "الحالة",
    sort: (v) => v.status,
    cell: (v) => (
      <Badge tone={STATUS_TONE[v.status]}>{STATUS_LABELS[v.status]}</Badge>
    ),
  },
  {
    id: "dur",
    header: "المدة",
    sort: (v) => v.durationMin,
    className: "num",
    cell: (v) => (
      <span className="text-muted num">{minutes(v.durationMin)}</span>
    ),
  },
  {
    id: "year",
    header: "السنة",
    sort: (v) => v.approxYear,
    className: "num",
    cell: (v) => (
      <span className="text-muted num">
        {v.approxYear ? digits(v.approxYear) : "—"}
      </span>
    ),
  },
];

function Toggle({
  on,
  onClick,
  icon,
  children,
}: {
  on: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={on}
      className={cn(
        "flex h-10 flex-1 items-center justify-center gap-1.5 rounded-[12px] border text-sm transition",
        on
          ? "border-primary-500 bg-primary-500/12 text-primary-700 dark:text-primary-300"
          : "border-line text-muted",
      )}
    >
      {icon}
      {children}
    </button>
  );
}

function Progress({ v }: { v: VideoRow }) {
  if (!v.durationMin || v.positionSec <= 0) return null;
  const pct = Math.min(100, (v.positionSec / (v.durationMin * 60)) * 100);
  return (
    <div
      className="h-1 w-full overflow-hidden rounded-full bg-black/8 dark:bg-white/10"
      role="progressbar"
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label="التقدّم في المشاهدة"
    >
      <div
        className="h-full rounded-full bg-primary-500"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

/** Fresh copy of the lesson (latest saved position), then the same player as the lesson page. */
function LessonPlayer({ id }: { id: number }) {
  const { data: v, isError } = useVideo(id);
  if (isError) return null;
  if (!v)
    return (
      <Skeleton className="aspect-video max-h-[60vh] w-full rounded-[12px]" />
    );
  return (
    <section
      aria-label="مشغّل الدرس"
      className="mx-auto grid w-full max-w-3xl gap-2"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold leading-snug">{v.title}</h2>
          {v.seriesTitle && (
            <p className="text-sm text-muted">
              {v.seriesTitle}
              {v.episodeLabel ? ` · ${v.episodeLabel}` : ""}
            </p>
          )}
        </div>
        <Link
          href={`/video/${v.id}`}
          className="flex h-9 shrink-0 items-center gap-1.5 rounded-[12px] border border-line px-3 text-sm text-muted hover:text-fg"
        >
          <ExternalLink className="size-4" aria-hidden />
          صفحة الدرس
        </Link>
      </div>
      <VideoPlayer
        key={v.id}
        videoId={v.id}
        youtubeId={v.youtubeId}
        title={v.title}
        startSec={v.positionSec}
      />
    </section>
  );
}
