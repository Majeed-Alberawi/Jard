"use client";

import { useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Columns3,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { digits } from "@/lib/format";
import { Skeleton } from "@/components/ui/misc";

export interface Column<T> {
  id: string;
  header: string;
  cell: (r: T) => ReactNode;
  /** Return a comparable value to make the column sortable. */
  sort?: (r: T) => string | number | null;
  className?: string;
  alwaysVisible?: boolean;
  /** Show as the title line of the mobile row card. */
  primary?: boolean;
}

const MD = "(min-width: 48rem)";
const subscribe = (cb: () => void) => {
  const m = window.matchMedia(MD);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};
const useDesktop = () =>
  useSyncExternalStore(
    subscribe,
    () => window.matchMedia(MD).matches,
    () => true,
  );

const SIZES = [10, 25, 50, 100];

export function DataTable<T>({
  columns,
  rows,
  rowId,
  loading,
  empty,
  rowHref,
  onRowSelect,
  selectedId,
  toolbar,
}: {
  columns: Column<T>[];
  rows: T[];
  rowId: (r: T) => string | number;
  loading?: boolean;
  empty: ReactNode;
  rowHref?: (r: T) => string;
  /** Alternative to rowHref: clicking a row selects it (e.g. load into a player) instead of navigating. */
  onRowSelect?: (r: T) => void;
  selectedId?: string | number | null;
  /** Rendered at the start of the toolbar row (search, filters). */
  toolbar?: ReactNode;
}) {
  const desktop = useDesktop();
  const [sort, setSort] = useState<{ id: string; dir: "asc" | "desc" } | null>(
    null,
  );
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const [menu, setMenu] = useState(false);
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(25);

  const cols = columns.filter((c) => c.alwaysVisible || !hidden.has(c.id));
  const sorted = useMemo(() => {
    const col = columns.find((c) => c.id === sort?.id);
    if (!col?.sort) return rows;
    const f = col.sort,
      d = sort!.dir === "asc" ? 1 : -1;
    return [...rows].sort((a, b) => {
      const x = f(a),
        y = f(b);
      if (x == null) return 1;
      if (y == null) return -1;
      return (
        (typeof x === "number" && typeof y === "number"
          ? x - y
          : String(x).localeCompare(String(y), "ar")) * d
      );
    });
  }, [rows, sort, columns]);

  const pages = Math.max(1, Math.ceil(sorted.length / size));
  const cur = Math.min(page, pages);
  const slice = sorted.slice((cur - 1) * size, cur * size);
  const from = sorted.length ? (cur - 1) * size + 1 : 0;
  const to = Math.min(sorted.length, cur * size);

  const toggleSort = (id: string) => {
    setPage(1);
    setSort((s) =>
      s?.id !== id
        ? { id, dir: "asc" }
        : s.dir === "asc"
          ? { id, dir: "desc" }
          : null,
    );
  };

  return (
    <div className="overflow-hidden rounded-[12px] border border-line bg-stage shadow-soft">
      <div className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 md:px-5">
        <div className="min-w-0 flex-1">{toolbar}</div>
        <div className="relative">
          <button
            onClick={() => setMenu((o) => !o)}
            aria-expanded={menu}
            className="flex h-10 items-center gap-2 rounded-[12px] border border-line px-4 text-sm text-muted transition hover:text-fg"
          >
            <Columns3 className="size-4" aria-hidden />
            الأعمدة
          </button>
          {menu && (
            <div className="absolute end-0 top-12 z-20 grid w-48 gap-1 rounded-[12px] border border-line bg-bg p-2 shadow-lift">
              {columns
                .filter((c) => !c.alwaysVisible)
                .map((c) => (
                  <label
                    key={c.id}
                    className="flex cursor-pointer items-center gap-2 rounded-[9px] px-2 py-1.5 text-sm hover:bg-black/5 dark:hover:bg-white/8"
                  >
                    <input
                      type="checkbox"
                      className="accent-primary-600"
                      checked={!hidden.has(c.id)}
                      onChange={() =>
                        setHidden((h) => {
                          const n = new Set(h);
                          n.has(c.id) ? n.delete(c.id) : n.add(c.id);
                          return n;
                        })
                      }
                    />
                    {c.header}
                  </label>
                ))}
            </div>
          )}
        </div>
      </div>

      {loading ? (
        <div
          className="grid gap-2 p-4"
          aria-busy="true"
          aria-label="جارٍ التحميل"
        >
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-12" />
          ))}
        </div>
      ) : !slice.length ? (
        <div className="p-2">{empty}</div>
      ) : desktop ? (
        <div className="max-h-[min(72vh,56rem)] overflow-auto">
          <table className="w-full border-separate border-spacing-0 text-start text-[15px]">
            <thead className="sticky top-0 z-10 bg-stage">
              <tr className="text-[13px] text-muted">
                {cols.map((c) => {
                  const active = sort?.id === c.id;
                  return (
                    <th
                      key={c.id}
                      scope="col"
                      aria-sort={
                        active
                          ? sort!.dir === "asc"
                            ? "ascending"
                            : "descending"
                          : undefined
                      }
                      className={cn(
                        "border-b border-line px-4 py-3 text-start font-medium whitespace-nowrap",
                        c.className,
                      )}
                    >
                      {c.sort ? (
                        <button
                          onClick={() => toggleSort(c.id)}
                          className={cn(
                            "group -mx-1.5 inline-flex items-center gap-1 rounded-md px-1.5 py-1 transition hover:bg-black/5 hover:text-fg dark:hover:bg-white/8",
                            active && "text-fg",
                          )}
                        >
                          {c.header}
                          {active ? (
                            sort!.dir === "asc" ? (
                              <ArrowUp className="size-3.5" />
                            ) : (
                              <ArrowDown className="size-3.5" />
                            )
                          ) : (
                            <ArrowUpDown className="size-3.5 opacity-0 transition group-hover:opacity-60" />
                          )}
                        </button>
                      ) : (
                        c.header
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="[&>tr:last-child>td]:border-b-0">
              {slice.map((r) => (
                <tr
                  key={rowId(r)}
                  aria-selected={
                    selectedId != null && rowId(r) === selectedId
                      ? true
                      : undefined
                  }
                  className={cn(
                    "transition hover:bg-black/[0.025] dark:hover:bg-white/[0.04]",
                    selectedId != null &&
                      rowId(r) === selectedId &&
                      "bg-primary-500/10",
                  )}
                >
                  {cols.map((c, i) => (
                    <td
                      key={c.id}
                      className={cn(
                        "border-b border-line px-4 py-3 align-middle",
                        c.className,
                      )}
                    >
                      {i === 0 && onRowSelect ? (
                        <button
                          type="button"
                          onClick={() => onRowSelect(r)}
                          aria-current={
                            selectedId != null && rowId(r) === selectedId
                              ? "true"
                              : undefined
                          }
                          className="block w-full text-start after:absolute after:inset-0"
                        >
                          {c.cell(r)}
                        </button>
                      ) : i === 0 && rowHref ? (
                        <a
                          href={rowHref(r)}
                          className="block after:absolute after:inset-0"
                        >
                          {c.cell(r)}
                        </a>
                      ) : (
                        c.cell(r)
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <ul className="divide-y divide-line">
          {slice.map((r) => {
            const primary = cols.find((c) => c.primary) ?? cols[0];
            const rest = cols.filter((c) => c !== primary);
            const body = (
              <div className="grid gap-2.5 px-4 py-4">
                <div className="font-medium leading-snug">
                  {primary.cell(r)}
                </div>
                <dl className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm">
                  {rest.map((c) => (
                    <div
                      key={c.id}
                      className="flex items-baseline justify-between gap-2"
                    >
                      <dt className="text-xs text-faint">{c.header}</dt>
                      <dd className="text-muted">{c.cell(r)}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            );
            const sel = selectedId != null && rowId(r) === selectedId;
            return (
              <li key={rowId(r)} className={cn(sel && "bg-primary-500/10")}>
                {onRowSelect ? (
                  <button
                    type="button"
                    onClick={() => onRowSelect(r)}
                    aria-current={sel ? "true" : undefined}
                    className="block w-full text-start active:bg-black/4"
                  >
                    {body}
                  </button>
                ) : rowHref ? (
                  <a href={rowHref(r)} className="block active:bg-black/4">
                    {body}
                  </a>
                ) : (
                  body
                )}
              </li>
            );
          })}
        </ul>
      )}

      <nav
        aria-label="التنقل بين الصفحات"
        className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 text-sm md:px-5"
      >
        <label className="flex items-center gap-2 text-muted">
          صفوف في الصفحة
          <select
            value={size}
            onChange={(e) => {
              setSize(Number(e.target.value));
              setPage(1);
            }}
            className="h-9 rounded-[9px] border border-line bg-bg px-2 text-fg"
          >
            {SIZES.map((n) => (
              <option key={n} value={n}>
                {digits(n)}
              </option>
            ))}
          </select>
        </label>
        <div className="flex items-center gap-3">
          <span className="text-muted num" aria-live="polite">
            {digits(from)}–{digits(to)} من {digits(sorted.length)}
          </span>
          <div className="flex items-center gap-1">
            <button
              disabled={cur <= 1}
              onClick={() => setPage(cur - 1)}
              aria-label="الصفحة السابقة"
              className="grid size-9 place-items-center rounded-[12px] border border-line transition enabled:hover:bg-black/5 disabled:opacity-40"
            >
              <ChevronRight className="size-4" />
            </button>
            <span className="min-w-14 text-center num">
              {digits(cur)} / {digits(pages)}
            </span>
            <button
              disabled={cur >= pages}
              onClick={() => setPage(cur + 1)}
              aria-label="الصفحة التالية"
              className="grid size-9 place-items-center rounded-[12px] border border-line transition enabled:hover:bg-black/5 disabled:opacity-40"
            >
              <ChevronLeft className="size-4" />
            </button>
          </div>
        </div>
      </nav>
    </div>
  );
}
