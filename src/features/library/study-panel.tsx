"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { Check, Clock, Repeat, Star, Trash2 } from "lucide-react";
import { STATUS_LABELS, type VideoDetail, type VideoStatus } from "@/lib/types";
import { clock, digits } from "@/lib/format";
import { cn } from "@/lib/cn";
import { usePlayer } from "@/features/player/store";
import { useFilterOptions } from "./queries";
import { useAddNote, useDeleteNote, useNotes, useUpdateState } from "./mutations";

const STATUSES: VideoStatus[] = ["unsorted", "assigned", "in_progress", "done", "to_repeat"];

export function StudyPanel({ v }: { v: VideoDetail }) {
  const update = useUpdateState(v.id);
  const tracks = useFilterOptions().data?.tracks;
  return (
    <div className="grid gap-5">
      <Field label="الحالة">
        <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="الحالة">
          {STATUSES.map((s) => (
            <button
              key={s}
              role="radio"
              aria-checked={v.status === s}
              onClick={() => update.mutate({ status: s })}
              className={cn("rounded-[12px] border px-3 py-1 text-xs transition", v.status === s ? "border-primary-600 bg-primary-600 text-white" : "border-line text-muted hover:text-fg")}
            >
              {STATUS_LABELS[s]}
            </button>
          ))}
        </div>
      </Field>

      <Field label="الأهمية">
        <Stars value={v.userImportance} onChange={(n) => update.mutate({ importance: n })} />
      </Field>

      <Field label="المسار">
        <select
          value={v.trackId ?? ""}
          onChange={(e) => update.mutate({ trackOverride: Number(e.target.value) })}
          aria-label="المسار"
          className="h-10 w-full rounded-[12px] border border-line bg-bg px-3 text-sm"
        >
          {!v.trackId && <option value="">—</option>}
          {tracks?.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
      </Field>

      <CoreIdea key={v.id} value={v.coreIdea ?? ""} onSave={(t) => update.mutate({ coreIdea: t || null })} />

      <Repeat_ v={v} onChange={(p) => update.mutate(p)} />
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <span className="text-xs text-faint">{label}</span>
      {children}
    </div>
  );
}

export function Stars({ value, onChange }: { value: number | null; onChange: (n: number | null) => void }) {
  return (
    <div className="flex gap-0.5" role="radiogroup" aria-label="الأهمية من ١ إلى ٥">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          role="radio"
          aria-checked={value === n}
          aria-label={`${digits(n)} من ٥`}
          onClick={() => onChange(value === n ? null : n)}
          className="grid size-9 place-items-center rounded-[9px] transition hover:bg-black/5 active:scale-90 dark:hover:bg-white/8"
        >
          <Star className={cn("size-5 transition", value && n <= value ? "fill-amber-400 text-amber-500" : "text-faint")} />
        </button>
      ))}
    </div>
  );
}

/** Saves on blur and 800ms after typing stops, so closing the tab right after typing keeps the text. */
function CoreIdea({ value, onSave }: { value: string; onSave: (t: string) => void }) {
  const [text, setText] = useState(value);
  const saved = useRef(value);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flush = (t: string) => {
    if (timer.current) clearTimeout(timer.current);
    if (t !== saved.current) { saved.current = t; onSave(t); }
  };
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  return (
    <Field label="الفكرة المحركة (جملة واحدة)">
      <textarea
        value={text}
        rows={2}
        maxLength={500}
        placeholder="ما الفكرة التي تحرّك هذا الفيديو؟"
        aria-label="الفكرة المحركة"
        onChange={(e) => {
          setText(e.target.value);
          if (timer.current) clearTimeout(timer.current);
          const t = e.target.value;
          timer.current = setTimeout(() => flush(t), 800);
        }}
        onBlur={() => flush(text)}
        className="w-full resize-none rounded-[12px] border border-line bg-bg p-3 text-sm leading-relaxed outline-none focus-visible:border-primary-500"
      />
    </Field>
  );
}

function Repeat_({ v, onChange }: { v: VideoDetail; onChange: (p: { needsReview: boolean; nextReviewAt?: string | null }) => void }) {
  const date = v.nextReviewAt ? v.nextReviewAt.slice(0, 10) : "";
  return (
    <div className="grid gap-2">
      <button
        aria-pressed={v.needsReview}
        onClick={() => onChange({ needsReview: !v.needsReview, ...(v.needsReview ? { nextReviewAt: null } : {}) })}
        className={cn("flex h-10 items-center justify-center gap-2 rounded-[12px] border text-sm transition", v.needsReview ? "border-primary-600 bg-primary-500/12 text-primary-700 dark:text-primary-300" : "border-line text-muted hover:text-fg")}
      >
        <Repeat className="size-4" aria-hidden />{v.needsReview ? "يحتاج تكراراً" : "علّمه للتكرار"}
      </button>
      {v.needsReview && (
        <label className="flex items-center justify-between gap-3 text-xs text-faint">
          موعد المراجعة
          <input
            type="date"
            value={date}
            onChange={(e) => onChange({ needsReview: true, nextReviewAt: e.target.value ? new Date(`${e.target.value}T09:00:00`).toISOString() : null })}
            className="h-9 rounded-[12px] border border-line bg-bg px-2 text-sm text-fg"
          />
        </label>
      )}
    </div>
  );
}

/** "12:45" or "1:02:03" in note text becomes a button that seeks the player. */
const TS = /\b(\d{1,2}:\d{2}(?::\d{2})?)\b/g;
const toSec = (t: string) => t.split(":").reduce((a, p) => a * 60 + Number(p), 0);

export function NoteText({ text }: { text: string }) {
  const seek = usePlayer((s) => s.seek);
  const parts = text.split(TS);
  return (
    <p className="whitespace-pre-wrap text-sm leading-relaxed">
      {parts.map((p, i) =>
        i % 2 === 1 ? (
          <button key={i} onClick={() => seek(toSec(p))} className="num rounded bg-primary-500/12 px-1 text-primary-700 hover:bg-primary-500/20 dark:text-primary-300" aria-label={`اذهب إلى ${p}`}>{p}</button>
        ) : (
          <Fragment key={i}>{p}</Fragment>
        ),
      )}
    </p>
  );
}

export function Notes({ videoId }: { videoId: number }) {
  const { data: notes, isLoading } = useNotes(videoId);
  const add = useAddNote(videoId);
  const del = useDeleteNote(videoId);
  const seek = usePlayer((s) => s.seek);
  const [text, setText] = useState("");
  const [stamp, setStamp] = useState(true);

  const submit = () => {
    const body = text.trim();
    if (!body) return;
    const sec = stamp ? Math.floor(usePlayer.getState().positionSec) : null;
    add.mutate({ body, timestampSec: sec });
    setText("");
  };

  return (
    <section aria-label="الملاحظات" className="grid gap-3">
      <h2 className="text-lg font-medium">الملاحظات</h2>
      <div className="grid gap-2 rounded-[12px] border border-line bg-stage p-3">
        <textarea
          value={text}
          rows={3}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if ((e.metaKey || e.ctrlKey) && e.key === "Enter") submit(); }}
          placeholder="اكتب ملاحظة… (اكتب 12:45 ليصبح رابطاً يقفز إلى اللحظة)"
          aria-label="ملاحظة جديدة"
          className="w-full resize-none bg-transparent text-sm leading-relaxed outline-none"
        />
        <div className="flex items-center justify-between gap-2">
          <label className="flex cursor-pointer items-center gap-2 text-xs text-muted">
            <input type="checkbox" checked={stamp} onChange={(e) => setStamp(e.target.checked)} className="accent-primary-600" />
            <Clock className="size-3.5" aria-hidden />ثبّت عند الموضع الحالي
          </label>
          <button onClick={submit} disabled={!text.trim()} className="flex h-9 items-center gap-1.5 rounded-[12px] bg-primary-600 px-4 text-sm text-white transition enabled:hover:bg-primary-700 disabled:opacity-40">
            <Check className="size-4" aria-hidden />حفظ
          </button>
        </div>
      </div>

      {isLoading ? null : !notes?.length ? (
        <p className="rounded-[12px] border border-dashed border-line p-4 text-center text-sm text-faint">لا ملاحظات بعد. أضف أول ملاحظة أثناء المشاهدة.</p>
      ) : (
        <ul className="grid gap-2">
          {notes.map((n) => (
            <li key={n.id} className="group flex gap-3 rounded-[12px] border border-line bg-stage p-3">
              {n.timestampSec != null ? (
                <button onClick={() => seek(n.timestampSec!)} className="num h-fit shrink-0 rounded-md bg-primary-500/12 px-2 py-0.5 text-xs text-primary-700 hover:bg-primary-500/20 dark:text-primary-300" aria-label={`اذهب إلى ${clock(n.timestampSec)}`}>
                  {clock(n.timestampSec)}
                </button>
              ) : <span className="w-1" />}
              <div className="min-w-0 flex-1"><NoteText text={n.body} /></div>
              <button onClick={() => del.mutate(n.id)} aria-label="حذف الملاحظة" className="grid size-8 shrink-0 place-items-center rounded-[9px] text-faint opacity-60 transition hover:bg-red-500/10 hover:text-red-600 group-hover:opacity-100">
                <Trash2 className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** Quick, never-blocking prompt shown once the video ends. */
export function FinishPrompt({ v, onClose }: { v: VideoDetail; onClose: () => void }) {
  const update = useUpdateState(v.id);
  return (
    <div role="status" className="grid gap-3 rounded-[12px] border border-primary-500/30 bg-primary-500/8 p-4">
      <div className="flex items-start justify-between gap-3">
        <p className="font-medium">أنهيت الفيديو. سجّل ذلك؟</p>
        <button onClick={onClose} className="text-xs text-muted hover:text-fg">لاحقاً</button>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Stars value={v.userImportance} onChange={(n) => update.mutate({ importance: n })} />
        <button onClick={() => update.mutate({ needsReview: true })} className={cn("flex h-9 items-center gap-1.5 rounded-[12px] border px-3 text-sm", v.needsReview ? "border-primary-600 text-primary-700" : "border-line text-muted")}>
          <Repeat className="size-4" aria-hidden />يحتاج تكراراً
        </button>
        <button onClick={() => { update.mutate({ status: v.needsReview ? "to_repeat" : "done" }); onClose(); }} className="flex h-9 items-center gap-1.5 rounded-[12px] bg-primary-600 px-4 text-sm text-white">
          <Check className="size-4" aria-hidden />تمّ
        </button>
      </div>
    </div>
  );
}
