"use client";

import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import {
  Check,
  ChevronDown,
  RotateCcw,
  ListPlus,
  Play,
  Search,
  Star,
  Video,
  X,
  Zap,
} from "lucide-react";
import { STATUS_LABELS, type VideoRow } from "@/lib/types";
import { clock, digits, minutes } from "@/lib/format";
import { cn } from "@/lib/cn";
import { Badge, EmptyState, ErrorState, Skeleton } from "@/components/ui/misc";
import { importanceScore } from "./score";
import { useQueue } from "./queue";

const PRESETS = [5, 10, 15, 30, 60];
const SORTS = {
  oldest: "الأقدم نشراً",
  smart: "الأهمية ثم الأقصر",
  shortest: "الأقصر أولاً",
  longest: "الأطول أولاً",
  newest: "الأحدث نشراً",
  title: "الاسم (أ ← ي)",
} as const;
type SortKey = keyof typeof SORTS;

/** Arabic-friendly match: drop diacritics/tatweel, fold alef/ya/ta-marbuta variants, lowercase. */
const norm = (t: string) =>
  t
    .normalize("NFKD")
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[إأآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .toLowerCase();

export function ListeningView() {
  const [max, setMax] = useState<number | null>(null);
  const [view, setView] = useState<"todo" | "done">("todo");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<SortKey>("oldest");
  const [stage, setStage] = useState("");
  const [year, setYear] = useState("");
  const [started, setStarted] = useState(false);
  const [openId, setOpenId] = useState<number | null>(null);
  const qc = useQueryClient();
  const enqueue = useQueue((s) => s.enqueue);
  const queued = useQueue((s) => s.items);
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["listening", max, view],
    queryFn: async () => {
      const r = await fetch(
        `/api/listening?${new URLSearchParams({ ...(max ? { maxMin: String(max) } : {}), ...(view === "done" ? { done: "1" } : {}) })}`,
      );
      if (!r.ok) throw new Error(String(r.status));
      return (await r.json()) as VideoRow[];
    },
    placeholderData: (p) => p,
  });

  const patch = useMutation({
    mutationFn: async ({ id, body }: { id: number; body: object }) => {
      const r = await fetch(`/api/videos/${id}/state`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!r.ok) throw new Error(String(r.status));
    },
    // Optimistic: the row leaves the list at once (done or promoted), rolled back on failure.
    onMutate: async ({ id }) => {
      await qc.cancelQueries({ queryKey: ["listening"] });
      const snaps = qc.getQueriesData<VideoRow[]>({ queryKey: ["listening"] });
      qc.setQueriesData<VideoRow[]>({ queryKey: ["listening"] }, (old) =>
        old?.filter((v) => v.id !== id),
      );
      return { snaps };
    },
    onError: (_e, _v, ctx) =>
      ctx?.snaps.forEach(([k, d]) => qc.setQueryData(k, d)),
    onSettled: () => {
      void qc.invalidateQueries({ queryKey: ["listening"] });
      void qc.invalidateQueries({ queryKey: ["today"] });
    },
  });

  const done = view === "done";
  const stages = useMemo(
    () =>
      [
        ...new Set(
          (data ?? [])
            .map((v) => v.stage)
            .filter((x): x is number => x != null),
        ),
      ].sort((a, b) => a - b),
    [data],
  );
  const years = useMemo(
    () =>
      [
        ...new Set(
          (data ?? [])
            .map((v) => v.approxYear)
            .filter((x): x is number => x != null),
        ),
      ].sort((a, b) => a - b),
    [data],
  );
  const rows = useMemo(() => {
    const nq = norm(q.trim());
    const out = (data ?? []).filter(
      (v) =>
        (!nq ||
          norm(
            `${v.title} ${v.seriesTitle ?? ""} ${v.coreIdea ?? ""}`,
          ).includes(nq)) &&
        (!stage || String(v.stage) === stage) &&
        (!year || String(v.approxYear) === year) &&
        (!started || v.positionSec > 0),
    );
    const by: Record<SortKey, ((a: VideoRow, b: VideoRow) => number) | null> = {
      smart: null,
      shortest: (a, b) => (a.durationMin ?? 0) - (b.durationMin ?? 0),
      longest: (a, b) => (b.durationMin ?? 0) - (a.durationMin ?? 0),
      newest: (a, b) =>
        (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""),
      oldest: (a, b) =>
        (a.publishedAt ?? "9").localeCompare(b.publishedAt ?? "9"),
      title: (a, b) => a.title.localeCompare(b.title, "ar"),
    };
    const cmp = by[sort];
    return cmp ? [...out].sort(cmp) : out; // smart = server order (importance, then shortest; recency in the done view)
  }, [data, q, sort, stage, year, started]);
  // Empty queue: load the first lesson *as the list is currently sorted* (paused), so the cassette is always
  // there and the next sound after a finished one follows the chosen order, not the server's smart order.
  const queueEmpty = queued.length === 0;
  const first = view === "todo" ? rows[0] : undefined;
  useEffect(() => {
    if (queueEmpty && first) enqueue(first);
  }, [queueEmpty, first, enqueue]);

  const filtered = !!q.trim() || !!stage || !!year || started;
  const resetFilters = () => {
    setQ("");
    setStage("");
    setYear("");
    setStarted(false);
  };
  const total = rows.reduce((s, v) => s + (v.durationMin ?? 0), 0);
  const addAll = () => rows.forEach((v) => enqueue(v));

  return (
    <div className="grid gap-6 pb-24">
      <div
        ref={(el) => {
          if (useQueue.getState().slot !== el) useQueue.setState({ slot: el });
        }}
        className="empty:hidden"
      />
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold">قائمة الاستماع</h1>
          <p className="mt-1 text-sm text-muted num">
            {data
              ? `${digits(rows.length)}${filtered ? ` من ${digits(data.length)}` : ""} مقطعاً · ${minutes(total)}`
              : "…"}{" "}
            ·{" "}
            {sort === "smart"
              ? done
                ? "الأحدث استماعاً أولاً"
                : "مرتبة بالأهمية ثم بالأقصر"
              : SORTS[sort]}
          </p>
        </div>
        {!!rows.length && !done && (
          <button
            onClick={addAll}
            className="flex h-10 items-center gap-2 rounded-[12px] border border-line px-4 text-sm hover:bg-black/4"
          >
            <ListPlus className="size-4" aria-hidden />
            أضف الكل إلى القائمة
          </button>
        )}
      </header>

      <div
        role="group"
        aria-label="عرض القائمة"
        className="flex w-fit gap-1 rounded-[12px] border border-line p-1"
      >
        {(
          [
            ["todo", "المتبقية"],
            ["done", "المنتهية"],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            aria-pressed={view === k}
            onClick={() => setView(k)}
            className={cn(
              "h-9 rounded-[9px] px-4 text-sm transition",
              view === k
                ? "bg-primary-600 text-white"
                : "text-muted hover:text-fg",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <div
        className="flex flex-wrap items-center gap-2"
        role="group"
        aria-label="الوقت المتاح"
      >
        <span className="text-sm text-muted">لدي</span>
        {PRESETS.map((m) => (
          <button
            key={m}
            aria-pressed={max === m}
            onClick={() => setMax(max === m ? null : m)}
            className={cn(
              "num h-9 rounded-[12px] border px-4 text-sm transition",
              max === m
                ? "border-primary-600 bg-primary-600 text-white"
                : "border-line text-muted hover:text-fg",
            )}
          >
            {digits(m)} د
          </button>
        ))}
        {max && (
          <button
            onClick={() => setMax(null)}
            className="text-sm text-primary-700 dark:text-primary-300"
          >
            الكل
          </button>
        )}
      </div>

      <div
        className="flex flex-wrap items-center gap-2"
        role="search"
        aria-label="بحث وفرز وتصفية"
      >
        <label className="relative min-w-[12rem] flex-1">
          <span className="sr-only">ابحث في المقاطع</span>
          <Search
            className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-faint"
            aria-hidden
          />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            type="search"
            placeholder="ابحث بالعنوان أو السلسلة أو الفكرة…"
            className="h-10 w-full rounded-[12px] border border-line bg-transparent ps-9 pe-4 text-sm outline-none focus-visible:border-primary-600"
          />
        </label>
        <Sel label="الفرز" value={sort} onChange={(v) => setSort(v as SortKey)}>
          {Object.entries(SORTS).map(([k, l]) => (
            <option key={k} value={k}>
              {l}
            </option>
          ))}
        </Sel>
        <Sel label="المرحلة" value={stage} onChange={setStage}>
          <option value="">كل المراحل</option>
          {stages.map((x) => (
            <option key={x} value={x}>{`المرحلة ${digits(x)}`}</option>
          ))}
        </Sel>
        <Sel label="سنة النشر التقريبية" value={year} onChange={setYear}>
          <option value="">كل السنوات</option>
          {years.map((x) => (
            <option key={x} value={x}>
              {digits(x)}
            </option>
          ))}
        </Sel>
        {!done && (
          <button
            aria-pressed={started}
            onClick={() => setStarted((v) => !v)}
            className={cn(
              "h-10 rounded-[12px] border px-4 text-sm transition",
              started
                ? "border-primary-600 bg-primary-600 text-white"
                : "border-line text-muted hover:text-fg",
            )}
          >
            بدأتُها
          </button>
        )}
        {(filtered || sort !== "oldest") && (
          <button
            onClick={() => {
              resetFilters();
              setSort("smart");
            }}
            className="flex h-10 items-center gap-1 rounded-[12px] px-3 text-sm text-primary-700 dark:text-primary-300"
          >
            <X className="size-4" aria-hidden />
            مسح
          </button>
        )}
      </div>

      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : isLoading || !data ? (
        <div className="grid gap-2" aria-busy="true">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-16" />
          ))}
        </div>
      ) : !data.length ? (
        <EmptyState
          title={
            done
              ? "لا مقاطع منتهية بعد"
              : max
                ? `لا مقاطع تتسع في ${digits(max)} دقائق`
                : "لا شيء للاستماع الآن"
          }
          hint={
            done
              ? "ستظهر هنا المقاطع التي أنهيتَها."
              : max
                ? "جرّب وقتاً أطول."
                : "أنجزتَ كل مقاطع الاستماع."
          }
        />
      ) : !rows.length ? (
        <EmptyState
          title="لا نتائج مطابقة"
          hint="غيّر البحث أو التصفية."
          action={
            <button
              onClick={resetFilters}
              className="text-primary-700 underline dark:text-primary-300"
            >
              مسح التصفية
            </button>
          }
        />
      ) : (
        <ul className="overflow-hidden rounded-[12px] border border-line bg-stage">
          {rows.map((v) => {
            const inQ = queued.some((q) => q.id === v.id);
            const score = importanceScore(v);
            return (
              <li key={v.id} className="border-b border-line last:border-0">
                <div className="flex items-center gap-3 px-4 py-3">
                  <button
                    onClick={() => enqueue(v, true)}
                    aria-label={`شغّل ${v.title}`}
                    className="group relative aspect-video h-12 shrink-0 overflow-hidden rounded-[9px] bg-primary-600 text-white transition active:scale-95"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`https://i.ytimg.com/vi/${v.youtubeId}/mqdefault.jpg`}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                      className="absolute inset-0 size-full object-cover"
                    />
                    <span className="absolute inset-0 grid place-items-center bg-black/25 transition group-hover:bg-black/40">
                      <Play
                        className="size-4 fill-current drop-shadow"
                        aria-hidden
                      />
                    </span>
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px]">{v.title}</p>
                    <p className="num mt-0.5 flex items-center gap-2 text-xs text-muted">
                      <span>{minutes(v.durationMin)}</span>
                      <span
                        className="flex items-center gap-0.5"
                        aria-label={`الأهمية ${digits(score)} من ٥`}
                      >
                        <Star
                          className="size-3 fill-amber-400 text-amber-500"
                          aria-hidden
                        />
                        {digits(score)}
                      </span>
                      {v.status === "done" ? (
                        <Badge tone="green">انتهى</Badge>
                      ) : (
                        v.positionSec > 0 && <Badge tone="amber">بدأتَ</Badge>
                      )}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-0.5">
                    <IconBtn
                      label={openId === v.id ? "إخفاء التفاصيل" : "التفاصيل"}
                      onClick={() => setOpenId(openId === v.id ? null : v.id)}
                      expanded={openId === v.id}
                    >
                      <ChevronDown
                        className={cn(
                          "size-[18px] transition-transform",
                          openId === v.id && "rotate-180",
                        )}
                      />
                    </IconBtn>
                    <IconBtn
                      label={inQ ? "في القائمة" : "أضف إلى القائمة"}
                      onClick={() => enqueue(v)}
                      disabled={inQ}
                    >
                      <ListPlus className="size-[18px]" />
                    </IconBtn>
                    {done ? (
                      <IconBtn
                        label="إرجاع إلى المتبقية"
                        onClick={() =>
                          patch.mutate({
                            id: v.id,
                            body: { status: "unsorted" },
                          })
                        }
                      >
                        <RotateCcw className="size-[18px]" />
                      </IconBtn>
                    ) : (
                      <>
                        <IconBtn
                          label="تم الاستماع"
                          onClick={() =>
                            patch.mutate({ id: v.id, body: { status: "done" } })
                          }
                        >
                          <Check className="size-[18px]" />
                        </IconBtn>
                        <IconBtn
                          label="رقِّه إلى مسار التركيز"
                          onClick={() =>
                            patch.mutate({
                              id: v.id,
                              body: { trackOverride: 1, status: "assigned" },
                            })
                          }
                        >
                          <Zap className="size-[18px]" />
                        </IconBtn>
                      </>
                    )}
                  </div>
                </div>
                {openId === v.id && <Details v={v} />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

const fmtDate = (iso: string) =>
  digits(
    new Intl.DateTimeFormat("ar", {
      year: "numeric",
      month: "long",
      day: "numeric",
      numberingSystem: "latn",
    }).format(new Date(`${iso}T00:00:00`)),
  );

function Sel({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  children: React.ReactNode;
}) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="num h-10 rounded-[12px] border border-line bg-transparent px-3 text-sm text-fg outline-none focus-visible:border-primary-600"
    >
      {children}
    </select>
  );
}

function Details({ v }: { v: VideoRow }) {
  const rows: [string, string | null][] = [
    [
      "السلسلة",
      v.seriesTitle
        ? `${v.seriesTitle}${v.episodeLabel ? ` · ${v.episodeLabel}` : ""}`
        : null,
    ],
    ["المسار", v.track],
    ["المرحلة", v.stage != null ? digits(v.stage) : null],
    ["تاريخ النشر", v.publishedAt ? fmtDate(v.publishedAt) : null],
    ["السنة التقريبية", v.approxYear != null ? digits(v.approxYear) : null],
    ["المدة", minutes(v.durationMin)],
    ["الحالة", STATUS_LABELS[v.status]],
    [
      "التقدم",
      v.positionSec > 0
        ? `${clock(v.positionSec)}${v.durationMin ? ` من ${minutes(v.durationMin)}` : ""}`
        : null,
    ],
    ["الفكرة الأساسية", v.coreIdea],
  ];
  return (
    <div className="border-t border-line bg-black/[0.02] px-4 py-3 dark:bg-white/[0.03]">
      <dl className="num grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
        {rows
          .filter(([, val]) => val)
          .map(([k, val]) => (
            <div
              key={k}
              className={cn(
                "flex gap-2",
                k === "الفكرة الأساسية" && "sm:col-span-2",
              )}
            >
              <dt className="shrink-0 text-muted">{k}:</dt>
              <dd className="min-w-0">{val}</dd>
            </div>
          ))}
      </dl>
      <Link
        href={`/video/${v.id}`}
        className="mt-3 inline-flex h-9 items-center gap-2 rounded-[12px] border border-line px-4 text-sm hover:bg-black/5 dark:hover:bg-white/8"
      >
        <Video className="size-4" aria-hidden />
        فتح كفيديو
      </Link>
    </div>
  );
}

function IconBtn({
  label,
  onClick,
  disabled,
  expanded,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  expanded?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      aria-expanded={expanded}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="grid size-9 place-items-center rounded-[12px] text-muted transition enabled:hover:bg-black/5 enabled:hover:text-fg disabled:opacity-40 dark:enabled:hover:bg-white/8"
    >
      {children}
    </button>
  );
}
