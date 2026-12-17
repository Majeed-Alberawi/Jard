"use client";

import { useRef, useState } from "react";
import { useTheme } from "next-themes";
import { useQueryClient } from "@tanstack/react-query";
import { Download, Upload } from "lucide-react";
import { cn } from "@/lib/cn";
import { getDigitMode, setDigitMode, type DigitMode } from "@/lib/format";

const card = "grid gap-4 rounded-[12px] border border-line bg-stage p-5";
const linkBtn = "flex h-10 items-center gap-2 rounded-[12px] border border-line px-4 text-sm text-muted transition hover:text-fg";

export function AppearanceSection() {
  const { theme, setTheme } = useTheme();
  const [digits, setDigits] = useState<DigitMode>(() => getDigitMode());
  const themes = [["system", "حسب الجهاز"], ["light", "فاتح"], ["dark", "داكن"]] as const;
  const modes = [["latn", "1 2 3 (غربية)"], ["arab", "١ ٢ ٣ (عربية)"]] as const;
  return (
    <section className={card} aria-label="المظهر">
      <h2 className="font-medium">المظهر</h2>
      <div className="grid gap-1.5">
        <span className="text-xs text-faint">السمة</span>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="السمة">
          {themes.map(([v, l]) => (
            <button key={v} role="radio" aria-checked={theme === v} onClick={() => setTheme(v)} className={cn("h-9 rounded-[12px] border px-4 text-sm transition", theme === v ? "border-primary-600 bg-primary-600 text-white" : "border-line text-muted hover:text-fg")}>{l}</button>
          ))}
        </div>
      </div>
      <div className="grid gap-1.5">
        <span className="text-xs text-faint">الأرقام</span>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="شكل الأرقام">
          {modes.map(([v, l]) => (
            <button
              key={v}
              role="radio"
              aria-checked={digits === v}
              onClick={() => {
                setDigitMode(v);
                setDigits(v);
                window.location.reload(); // numbers are rendered everywhere; a reload applies the choice consistently
              }}
              className={cn("h-9 rounded-[12px] border px-4 text-sm transition", digits === v ? "border-primary-600 bg-primary-600 text-white" : "border-line text-muted hover:text-fg")}
            >
              {l}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export function DataSection() {
  const qc = useQueryClient();
  const file = useRef<HTMLInputElement>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [undo, setUndo] = useState<string | null>(null);

  const run = async (f: File) => {
    setMsg(null);
    try {
      const body = await f.text();
      const r = await fetch("/api/import", { method: "POST", headers: { "Content-Type": "application/json" }, body });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error === "invalid_backup" ? `الملف غير صالح: ${(data.detail ?? []).join("، ")}` : data.error === "too_large" ? "الملف كبير جداً." : "تعذّر الاستيراد.");
      setUndo(URL.createObjectURL(new Blob([JSON.stringify(data.previous, null, 1)], { type: "application/json" })));
      setMsg({ ok: true, text: "استُوردت البيانات. نُزّلت نسخة من بياناتك السابقة للتراجع (الرابط أدناه)." });
      await qc.invalidateQueries();
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message });
    } finally {
      setConfirmed(false);
      if (file.current) file.current.value = "";
    }
  };

  return (
    <section className={card} aria-label="البيانات">
      <h2 className="font-medium">البيانات</h2>
      <div className="grid gap-2">
        <span className="text-xs text-faint">تصدير</span>
        <div className="flex flex-wrap gap-2">
          <a href="/api/export?kind=json" download className={linkBtn}><Download className="size-4" aria-hidden />نسخة كاملة (JSON)</a>
          <a href="/api/export?kind=videos" download className={linkBtn}><Download className="size-4" aria-hidden />الفيديوهات وحالتها (CSV)</a>
          <a href="/api/export?kind=notes" download className={linkBtn}><Download className="size-4" aria-hidden />الملاحظات (CSV)</a>
        </div>
      </div>
      <div className="grid gap-2 border-t border-line pt-4">
        <span className="text-xs text-faint">استيراد نسخة JSON</span>
        <label className="flex cursor-pointer items-center gap-2 text-sm text-muted">
          <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} className="accent-primary-600" />
          أفهم أن الاستيراد <b className="text-fg">يستبدل كل بياناتي الحالية</b> (التقدم والملاحظات والمراجعات والتذكيرات).
        </label>
        <div>
          <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => e.target.files?.[0] && void run(e.target.files[0])} aria-label="ملف النسخة الاحتياطية" />
          <button disabled={!confirmed} onClick={() => file.current?.click()} className={cn(linkBtn, "enabled:hover:bg-black/4 disabled:opacity-40")}><Upload className="size-4" aria-hidden />اختر ملفاً واستورد</button>
        </div>
        {msg && <p role="status" className={cn("text-sm", msg.ok ? "text-primary-700 dark:text-primary-300" : "text-red-600")}>{msg.text}</p>}
        {undo && <a href={undo} download="jard-before-import.json" className="w-fit text-sm text-primary-700 underline dark:text-primary-300">تنزيل نسخة بياناتك قبل الاستيراد</a>}
      </div>
    </section>
  );
}
