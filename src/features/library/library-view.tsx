"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { LayoutGrid, Rows3, Search, SlidersHorizontal, Star, X, Repeat } from "lucide-react";
import { motion } from "framer-motion";
import { parseFilters, toQuery } from "@/lib/api";
import { STATUS_LABELS, type VideoFilters, type VideoRow, type VideoStatus } from "@/lib/types";
import { digits, minutes } from "@/lib/format";
import { cn } from "@/lib/cn";
import { Badge, EmptyState, ErrorState, Skeleton } from "@/components/ui/misc";
import { useFilterOptions, useVideos } from "./queries";

const STATUS_TONE: Record<VideoStatus, "neutral" | "primary" | "amber" | "green"> = {
  unsorted: "neutral",
  assigned: "primary",
  in_progress: "amber",
  done: "green",
  to_repeat: "primary",
};

const selectCls =
  "h-10 w-full rounded-xl border border-line bg-glass-strong px-3 text-sm text-fg outline-none transition focus-visible:border-primary-500";

function Select({ label, value, onChange, children }: { label: string; value: string | number | undefined; onChange: (v: string) => void; children: React.ReactNode }) {
  return (
    <label className="grid gap-1 text-xs text-muted">
      {label}
      <select className={selectCls} value={value ?? ""} onChange={(e) => onChange(e.target.value)}>
        {children}
      </select>
    </label>
  );
}

export function LibraryView() {
  const router = useRouter();
  const path = usePathname();
  const sp = useSearchParams();
  const filters = useMemo(() => parseFilters(new URLSearchParams(sp.toString())), [sp]);
  const [view, setView] = useState<"table" | "cards">("table");
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState(filters.q ?? "");

  const set = (patch: Partial<VideoFilters>) => {
    const next = { ...filters, ...patch } as Record<string, unknown>;
    for (const k of Object.keys(next)) if (next[k] === undefined || next[k] === "" || next[k] === false || Number.isNaN(next[k])) delete next[k];
    const qs = toQuery(next as VideoFilters);
    router.replace(qs ? `${path}?${qs}` : path, { scroll: false });
  };

  // Debounced search -> URL.
  useEffect(() => {
    const t = setTimeout(() => q !== (filters.q ?? "") && set({ q: q || undefined }), 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const opts = useFilterOptions().data;
  const { data, isLoading, isError, refetch, isFetching } = useVideos(filters);
  const num = (v: string) => (v === "" ? undefined : Number(v));
  const active = Object.entries(filters).filter(([k, v]) => k !== "q" && v).length;

  return (
    <div className="grid gap-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold">المكتبة</h1>
          <p className="mt-1 text-sm text-muted num">
            {data ? `${digits(data.length)} فيديو` : "…"}
            {data && data.length > 0 && ` · ${minutes(data.reduce((s, v) => s + (v.durationMin ?? 0), 0))}`}
          </p>
        </div>
        <div className="glass flex rounded-xl p-1" role="group" aria-label="طريقة العرض">
          {([["table", Rows3, "جدول"], ["cards", LayoutGrid, "بطاقات"]] as const).map(([v, Icon, label]) => (
            <button
              key={v}
              onClick={() => setView(v)}
              aria-pressed={view === v}
              aria-label={`عرض ${label}`}
              className={cn("grid size-9 place-items-center rounded-lg transition", view === v ? "bg-primary-600 text-white" : "text-muted hover:text-fg")}
            >
              <Icon className="size-[18px]" aria-hidden />
            </button>
          ))}
        </div>
      </header>

      <div className="glass-strong grid gap-4 rounded-[22px] p-3 md:p-4">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute inset-y-0 start-3 my-auto size-[18px] text-faint" aria-hidden />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="ابحث في العناوين والملاحظات…"
              aria-label="بحث نصي"
              className="h-11 w-full rounded-xl border border-line bg-glass-strong ps-10 pe-3 text-[15px] outline-none transition placeholder:text-faint focus-visible:border-primary-500"
            />
          </div>
          <button
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            className="glass relative flex h-11 items-center gap-2 rounded-xl px-4 text-sm"
          >
            <SlidersHorizontal className="size-[18px]" aria-hidden />
            <span className="hidden sm:inline">تصفية</span>
            {active > 0 && <span className="grid size-5 place-items-center rounded-full bg-primary-600 text-[11px] text-white num">{digits(active)}</span>}
          </button>
        </div>

        {open && (
          <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 380, damping: 32 }} className="grid gap-3">
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <Select label="المسار" value={filters.track} onChange={(v) => set({ track: num(v) })}>
                <option value="">الكل</option>
                {opts?.tracks.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </Select>
              <Select label="الحالة" value={filters.status} onChange={(v) => set({ status: (v || undefined) as VideoStatus | undefined })}>
                <option value="">الكل</option>
                {(Object.keys(STATUS_LABELS) as VideoStatus[]).map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
              </Select>
              <Select label="الأهمية (١–٥)" value={filters.importance} onChange={(v) => set({ importance: num(v) })}>
                <option value="">الكل</option>
                {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{digits(n)} ★</option>)}
              </Select>
              <Select label="الفترة (السنة)" value={filters.year} onChange={(v) => set({ year: num(v) })}>
                <option value="">كل السنوات</option>
                {opts?.years.map((y) => <option key={y} value={y}>{digits(y)}</option>)}
              </Select>
              <Select label="السلسلة" value={filters.series} onChange={(v) => set({ series: num(v) })}>
                <option value="">كل السلاسل</option>
                {opts?.series.map((s) => <option key={s.id} value={s.id}>{s.isCentral ? "★ " : ""}{s.title}</option>)}
              </Select>
              <Select label="الوسم" value={filters.tag} onChange={(v) => set({ tag: num(v) })}>
                <option value="">الكل</option>
                {opts?.tags.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </Select>
              <Select label="المدة" value={`${filters.minDur ?? ""}-${filters.maxDur ?? ""}`} onChange={(v) => { const [a, b] = v.split("-"); set({ minDur: num(a), maxDur: num(b) }); }}>
                <option value="-">أي مدة</option>
                <option value="-5">أقل من ٥ د</option>
                <option value="5-15">٥–١٥ د</option>
                <option value="15-45">١٥–٤٥ د</option>
                <option value="45-">أكثر من ٤٥ د</option>
              </Select>
              <div className="flex items-end gap-2">
                <Toggle on={!!filters.central} onClick={() => set({ central: !filters.central })} icon={<Star className="size-4" />}>مركزية</Toggle>
                <Toggle on={!!filters.needsReview} onClick={() => set({ needsReview: !filters.needsReview })} icon={<Repeat className="size-4" />}>تكرار</Toggle>
              </div>
            </div>
            {active > 0 && (
              <button onClick={() => { setQ(""); router.replace(path); }} className="flex w-fit items-center gap-1 text-sm text-primary-700 dark:text-primary-300">
                <X className="size-4" aria-hidden /> مسح كل المرشحات
              </button>
            )}
          </motion.div>
        )}
      </div>

      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : isLoading ? (
        <div className="grid gap-2" aria-busy="true" aria-label="جارٍ التحميل">
          {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-16" />)}
        </div>
      ) : !data?.length ? (
        <EmptyState title="لا نتائج" hint="جرّب تخفيف المرشحات أو تغيير كلمات البحث." />
      ) : (
        <div className={cn("transition-opacity", isFetching && "opacity-70")}>
          {view === "table" ? <Table rows={data} /> : <Cards rows={data} />}
        </div>
      )}
    </div>
  );
}

function Toggle({ on, onClick, icon, children }: { on: boolean; onClick: () => void; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={on}
      className={cn("flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border text-sm transition", on ? "border-primary-500 bg-primary-500/12 text-primary-700 dark:text-primary-300" : "border-line text-muted")}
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
    <div className="h-1 w-full overflow-hidden rounded-full bg-black/8 dark:bg-white/10" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} aria-label="التقدّم في المشاهدة">
      <div className="h-full rounded-full bg-primary-500" style={{ width: `${pct}%` }} />
    </div>
  );
}

function Table({ rows }: { rows: VideoRow[] }) {
  return (
    <div className="glass overflow-hidden rounded-[22px]">
      <div className="hidden grid-cols-[1fr_7rem_6rem_5rem_6rem] gap-4 border-b border-line px-5 py-3 text-xs text-muted md:grid">
        <span>العنوان</span><span>المسار</span><span>الحالة</span><span>المدة</span><span>السنة</span>
      </div>
      <ul className="divide-y divide-line">
        {rows.map((v) => (
          <li key={v.id}>
            <Link href={`/video/${v.id}`} className="grid gap-1.5 px-4 py-3.5 transition hover:bg-primary-500/6 md:grid-cols-[1fr_7rem_6rem_5rem_6rem] md:items-center md:gap-4 md:px-5">
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 text-[15px] leading-snug">
                  {v.isCentral && <Star className="size-4 shrink-0 fill-amber-400 text-amber-500" aria-label="مركزية" />}
                  <span className="truncate">{v.title}</span>
                </p>
                {v.seriesTitle && <p className="mt-0.5 truncate text-xs text-faint">{v.seriesTitle}{v.episodeLabel ? ` · ${v.episodeLabel}` : ""}</p>}
                <div className="mt-2 md:hidden"><Progress v={v} /></div>
              </div>
              <span className="text-sm text-muted">{v.track ?? "—"}</span>
              <span><Badge tone={STATUS_TONE[v.status]}>{STATUS_LABELS[v.status]}</Badge></span>
              <span className="text-sm text-muted num">{minutes(v.durationMin)}</span>
              <span className="text-sm text-muted num">{v.approxYear ? digits(v.approxYear) : "—"}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Cards({ rows }: { rows: VideoRow[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {rows.map((v) => (
        <li key={v.id}>
          <motion.div whileHover={{ y: -3 }} transition={{ type: "spring", stiffness: 400, damping: 28 }} className="h-full">
            <Link href={`/video/${v.id}`} className="glass flex h-full flex-col gap-3 rounded-[20px] p-4 transition hover:shadow-lift">
              <div className="flex items-start justify-between gap-2">
                <Badge tone={STATUS_TONE[v.status]}>{STATUS_LABELS[v.status]}</Badge>
                {v.isCentral && <Star className="size-4 fill-amber-400 text-amber-500" aria-label="مركزية" />}
              </div>
              <h3 className="line-clamp-3 flex-1 text-[15px] font-medium leading-relaxed">{v.title}</h3>
              <Progress v={v} />
              <p className="flex items-center justify-between text-xs text-muted num">
                <span>{v.track ?? "—"}</span>
                <span>{minutes(v.durationMin)} · {v.approxYear ? digits(v.approxYear) : "—"}</span>
              </p>
            </Link>
          </motion.div>
        </li>
      ))}
    </ul>
  );
}
