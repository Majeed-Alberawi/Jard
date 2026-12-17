"use client";

import Link from "next/link";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronDown, Trash2 } from "lucide-react";
import type { BookItem, Note } from "@/lib/types";
import { digits } from "@/lib/format";
import { pct } from "@/lib/stats";
import { cn } from "@/lib/cn";
import { Badge, EmptyState, ErrorState, Skeleton } from "@/components/ui/misc";

const J = { "Content-Type": "application/json" };

async function get<T>(u: string): Promise<T> {
  const r = await fetch(u);
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
}

export function BooksView() {
  const { data, isLoading, isError, refetch } = useQuery({ queryKey: ["books"], queryFn: () => get<BookItem[]>("/api/books") });
  const groups = new Map<string, BookItem[]>();
  data?.forEach((b) => groups.set(b.group ?? "أخرى", [...(groups.get(b.group ?? "أخرى") ?? []), b]));

  return (
    <div className="grid gap-8">
      <header>
        <h1 className="text-3xl font-semibold">الكتب</h1>
        <p className="mt-1 text-sm text-muted">مجموعات الكتب بترتيب القراءة، وكيف تُقرأ كل منها، وتقدّمك فيها.</p>
      </header>
      {isError ? <ErrorState onRetry={() => refetch()} /> : isLoading || !data ? (
        <Skeleton className="h-72" />
      ) : !data.length ? <EmptyState title="لا كتب" /> : (
        [...groups].map(([name, books]) => (
          <section key={name} aria-label={name} className="grid gap-3">
            <h2 className="text-lg font-medium">{name}</h2>
            <ul className="grid gap-3">{books.map((b) => <li key={b.id}><BookCard b={b} /></li>)}</ul>
          </section>
        ))
      )}
    </div>
  );
}

function BookCard({ b }: { b: BookItem }) {
  // Cards only mount client-side (data comes from a query), so reading the hash here is hydration-safe.
  const [open, setOpen] = useState(() => typeof window !== "undefined" && window.location.hash === `#book-${b.id}`);
  const qc = useQueryClient();
  const [read, setRead] = useState(String(b.pagesRead));
  const [total, setTotal] = useState(b.totalPages ? String(b.totalPages) : "");

  const save = useMutation({
    mutationFn: async (p: { pagesRead?: number; totalPages?: number | null }) => {
      const r = await fetch(`/api/books/${b.id}/progress`, { method: "PUT", headers: J, body: JSON.stringify(p) });
      if (!r.ok) throw new Error(String(r.status));
    },
    // Optimistic: the bar moves immediately.
    onMutate: async (p) => {
      await qc.cancelQueries({ queryKey: ["books"] });
      const prev = qc.getQueryData<BookItem[]>(["books"]);
      qc.setQueryData<BookItem[]>(["books"], (old) => old?.map((x) => (x.id === b.id ? { ...x, pagesRead: p.pagesRead ?? x.pagesRead, totalPages: p.totalPages === undefined ? x.totalPages : p.totalPages } : x)));
      return { prev };
    },
    onError: (_e, _p, c) => c?.prev && qc.setQueryData(["books"], c.prev),
    onSettled: () => qc.invalidateQueries({ queryKey: ["books"] }),
  });

  const value = b.totalPages ? pct(b.pagesRead, b.totalPages) : 0;
  const commit = () => {
    const r = Math.max(0, Math.floor(Number(read) || 0));
    const t = total ? Math.max(1, Math.floor(Number(total))) : null;
    if (r !== b.pagesRead || t !== b.totalPages) save.mutate({ pagesRead: r, totalPages: t });
  };

  return (
    <article id={`book-${b.id}`} className="rounded-[12px] border border-line bg-stage shadow-soft">
      <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex w-full items-center gap-3 p-4 text-start">
        {b.readOrder != null && <span className="num grid size-8 shrink-0 place-items-center rounded-full bg-primary-500/12 text-sm font-medium text-primary-700 dark:text-primary-300" aria-label={`ترتيب القراءة ${digits(b.readOrder)}`}>{digits(b.readOrder)}</span>}
        <span className="min-w-0 flex-1">
          <span className="block font-medium">{b.title}</span>
          {b.howToRead && <span className="mt-0.5 block text-sm text-muted">{b.howToRead}</span>}
          {b.totalPages && <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-black/8 dark:bg-white/10" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} aria-label={`تقدم ${b.title}`}><span className="block h-full rounded-full bg-primary-500" style={{ width: `${value}%` }} /></span>}
        </span>
        {b.status === "done" && <Badge tone="green">منتهٍ</Badge>}
        <ChevronDown className={cn("size-4 shrink-0 text-muted transition", open && "rotate-180")} aria-hidden />
      </button>

      {open && (
        <div className="grid gap-5 border-t border-line p-4">
          {b.note && <p className="text-sm leading-relaxed text-muted">{b.note}</p>}
          {b.series.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="text-xs text-faint">السلاسل المرتبطة</span>
              {b.series.map((s) => <Link key={s.id} href={`/series/${s.id}`} className="rounded-[12px] border border-line px-3 py-1 hover:bg-black/4">{s.title}</Link>)}
            </div>
          )}
          <div className="flex flex-wrap items-end gap-3">
            <label className="grid gap-1 text-xs text-faint">الصفحات المقروءة
              <input type="number" min={0} inputMode="numeric" value={read} onChange={(e) => setRead(e.target.value)} onBlur={commit} className="num h-10 w-28 rounded-[12px] border border-line bg-bg px-3 text-sm text-fg" />
            </label>
            <label className="grid gap-1 text-xs text-faint">إجمالي الصفحات
              <input type="number" min={1} inputMode="numeric" value={total} onChange={(e) => setTotal(e.target.value)} onBlur={commit} className="num h-10 w-28 rounded-[12px] border border-line bg-bg px-3 text-sm text-fg" />
            </label>
            {b.totalPages && <p className="num pb-2 text-sm text-muted">{digits(value)}٪</p>}
          </div>
          <BookNotes bookId={b.id} />
        </div>
      )}
    </article>
  );
}

function BookNotes({ bookId }: { bookId: number }) {
  const qc = useQueryClient();
  const key = ["book-notes", bookId];
  const { data } = useQuery({ queryKey: key, queryFn: () => get<Note[]>(`/api/books/${bookId}/notes`) });
  const [text, setText] = useState("");
  const add = useMutation({
    mutationFn: async (body: string) => {
      const r = await fetch(`/api/books/${bookId}/notes`, { method: "POST", headers: J, body: JSON.stringify({ body }) });
      if (!r.ok) throw new Error(String(r.status));
    },
    onMutate: async (body) => {
      await qc.cancelQueries({ queryKey: key });
      const prev = qc.getQueryData<Note[]>(key) ?? [];
      qc.setQueryData<Note[]>(key, [...prev, { id: -Date.now(), videoId: bookId, body, timestampSec: null, createdAt: new Date().toISOString() }]);
      return { prev };
    },
    onError: (_e, _b, c) => c && qc.setQueryData(key, c.prev),
    onSettled: () => qc.invalidateQueries({ queryKey: key }),
  });
  const del = useMutation({
    mutationFn: async (id: number) => { const r = await fetch(`/api/notes/${id}`, { method: "DELETE" }); if (!r.ok) throw new Error(String(r.status)); },
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: key });
      const prev = qc.getQueryData<Note[]>(key) ?? [];
      qc.setQueryData<Note[]>(key, prev.filter((n) => n.id !== id));
      return { prev };
    },
    onError: (_e, _i, c) => c && qc.setQueryData(key, c.prev),
    onSettled: () => qc.invalidateQueries({ queryKey: key }),
  });

  const submit = () => { const t = text.trim(); if (t) { add.mutate(t); setText(""); } };
  return (
    <div className="grid gap-2">
      <h3 className="text-sm font-medium">ملاحظات القراءة</h3>
      {data?.map((n) => (
        <div key={n.id} className="group flex items-start gap-2 rounded-[12px] bg-black/[0.03] p-3 text-sm leading-relaxed dark:bg-white/5">
          <p className="min-w-0 flex-1 whitespace-pre-wrap">{n.body}</p>
          <button onClick={() => del.mutate(n.id)} aria-label="حذف الملاحظة" className="text-faint opacity-60 hover:text-red-600 group-hover:opacity-100"><Trash2 className="size-4" /></button>
        </div>
      ))}
      <div className="flex gap-2">
        <textarea value={text} rows={2} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if ((e.metaKey || e.ctrlKey) && e.key === "Enter") submit(); }} placeholder="فائدة، اقتباس، أو سؤال…" aria-label="ملاحظة قراءة جديدة" className="min-w-0 flex-1 resize-none rounded-[12px] border border-line bg-bg p-3 text-sm outline-none focus-visible:border-primary-500" />
        <button onClick={submit} disabled={!text.trim()} className="h-fit self-end rounded-[12px] bg-primary-600 px-4 py-2.5 text-sm text-white enabled:hover:bg-primary-700 disabled:opacity-40">حفظ</button>
      </div>
    </div>
  );
}
