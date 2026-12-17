"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bookmark, Check, Plus, X } from "lucide-react";
import { cn } from "@/lib/cn";
import type { SavedView } from "@/server/repo/views";

const J = { "Content-Type": "application/json" };

/** Named library filters. `current` is the active query string; `onApply` navigates to a saved one. */
export function SavedViews({ current, onApply }: { current: string; onApply: (query: string) => void }) {
  const qc = useQueryClient();
  const [naming, setNaming] = useState(false);
  const [name, setName] = useState("");
  const { data } = useQuery({
    queryKey: ["views"],
    queryFn: async () => (await (await fetch("/api/views")).json()) as SavedView[],
  });

  const add = useMutation({
    mutationFn: async (n: string) => {
      const r = await fetch("/api/views", { method: "POST", headers: J, body: JSON.stringify({ name: n, query: current }) });
      if (!r.ok) throw new Error(String(r.status));
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ["views"] }),
  });
  const del = useMutation({
    mutationFn: async (id: number) => {
      const r = await fetch(`/api/views/${id}`, { method: "DELETE" });
      if (!r.ok) throw new Error(String(r.status));
    },
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: ["views"] });
      const prev = qc.getQueryData<SavedView[]>(["views"]);
      qc.setQueryData<SavedView[]>(["views"], (o) => o?.filter((v) => v.id !== id));
      return { prev };
    },
    onError: (_e, _i, c) => c?.prev && qc.setQueryData(["views"], c.prev),
    onSettled: () => qc.invalidateQueries({ queryKey: ["views"] }),
  });

  const submit = () => {
    const n = name.trim();
    if (!n) return;
    add.mutate(n);
    setName("");
    setNaming(false);
  };

  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="العروض المحفوظة">
      <Bookmark className="size-4 text-faint" aria-hidden />
      {data?.map((v) => (
        <span key={v.id} className={cn("group flex items-center rounded-[12px] border border-line text-sm", v.query === current && "border-primary-600 bg-primary-500/12")}>
          <button onClick={() => onApply(v.query)} className="py-1 ps-3 pe-2 transition hover:text-primary-700">{v.name}</button>
          <button onClick={() => del.mutate(v.id)} aria-label={`حذف العرض ${v.name}`} className="grid size-6 place-items-center rounded-full pe-1 text-faint opacity-60 hover:text-red-600 group-hover:opacity-100">
            <X className="size-3.5" />
          </button>
        </span>
      ))}
      {naming ? (
        <span className="flex items-center gap-1">
          <input
            autoFocus
            value={name}
            maxLength={60}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") submit();
              if (e.key === "Escape") setNaming(false);
            }}
            placeholder="اسم العرض"
            aria-label="اسم العرض المحفوظ"
            className="h-8 w-36 rounded-[12px] border border-line bg-bg px-3 text-sm outline-none focus-visible:border-primary-500"
          />
          <button onClick={submit} aria-label="حفظ العرض" className="grid size-8 place-items-center rounded-[12px] bg-primary-600 text-white"><Check className="size-4" /></button>
        </span>
      ) : (
        <button onClick={() => setNaming(true)} className="flex h-8 items-center gap-1 rounded-[12px] border border-dashed border-line px-3 text-sm text-muted transition hover:text-fg">
          <Plus className="size-3.5" aria-hidden />حفظ العرض الحالي
        </button>
      )}
    </div>
  );
}
