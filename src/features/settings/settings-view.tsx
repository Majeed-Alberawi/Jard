"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, BellOff, Plus, Send, Trash2 } from "lucide-react";
import {
  ALL_DAYS,
  KIND_LABELS,
  hasDay,
  toggleDay,
  type Channel,
  type ReminderKind,
} from "@/lib/reminders";
import { digits } from "@/lib/format";
import { cn } from "@/lib/cn";
import { InstallApp } from "@/components/install-app";
import { ErrorState, Skeleton } from "@/components/ui/misc";
import { AppearanceSection, DataSection } from "./data-section";
import type { Reminder } from "@/server/repo/reminders";

const J = { "Content-Type": "application/json" };
const DAYS = [
  "الأحد",
  "الاثنين",
  "الثلاثاء",
  "الأربعاء",
  "الخميس",
  "الجمعة",
  "السبت",
];
const card = "grid gap-4 rounded-[12px] border border-line bg-stage p-5";
const input =
  "h-10 rounded-[12px] border border-line bg-bg px-3 text-sm outline-none focus-visible:border-primary-500";

async function call<T = unknown>(
  url: string,
  method: string,
  body?: unknown,
): Promise<T> {
  const r = await fetch(url, {
    method,
    headers: J,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok)
    throw new Error((data as { error?: string }).error ?? String(r.status));
  return data as T;
}

interface Settings {
  dailyGoalMin: number;
  activeDayMin: number;
  timeZone: string;
  reminderEmail: string | null;
}
interface PushInfo {
  publicKey: string | null;
  emailConfigured: boolean;
  devices: number;
}

const ERR: Record<string, string> = {
  no_devices: "لا جهاز مفعّل. فعّل الإشعارات على هذا الجهاز أولاً.",
  no_email: "احفظ بريدك الإلكتروني أولاً.",
  push_not_configured: "مفاتيح VAPID غير مضبوطة على الخادم.",
  email_not_configured: "لم يُضبط RESEND_API_KEY على الخادم.",
};
const errText = (e: Error) => ERR[e.message] ?? "تعذّر الإرسال. حاول لاحقاً.";

export function SettingsView() {
  const qc = useQueryClient();
  const s = useQuery({
    queryKey: ["settings"],
    queryFn: () => call<Settings>("/api/settings", "GET"),
  });
  const p = useQuery({
    queryKey: ["push-info"],
    queryFn: () => call<PushInfo>("/api/push/key", "GET"),
  });
  const save = useMutation({
    mutationFn: (b: Partial<Settings>) => call("/api/settings", "PUT", b),
    onMutate: async (b) => {
      await qc.cancelQueries({ queryKey: ["settings"] });
      const prev = qc.getQueryData<Settings>(["settings"]);
      if (prev) qc.setQueryData(["settings"], { ...prev, ...b });
      return { prev };
    },
    onError: (_e, _b, c) => c?.prev && qc.setQueryData(["settings"], c.prev),
    onSettled: () => {
      void qc.invalidateQueries({ queryKey: ["settings"] });
      void qc.invalidateQueries({ queryKey: ["today"] });
    },
  });

  if (s.isError || p.isError)
    return (
      <ErrorState
        onRetry={() => {
          void s.refetch();
          void p.refetch();
        }}
      />
    );
  if (!s.data || !p.data)
    return (
      <div className="grid gap-4">
        <Skeleton className="h-40" />
        <Skeleton className="h-56" />
      </div>
    );

  return (
    <div className="grid gap-6">
      <header>
        <h1 className="text-3xl font-semibold">الإعدادات</h1>
        <p className="mt-1 text-sm text-muted">كل تغيير يُحفظ فوراً.</p>
      </header>

      <section className={card} aria-label="الدراسة">
        <h2 className="font-medium">الدراسة والتوقيت</h2>
        <div className="flex flex-wrap gap-4">
          <NumberField
            key={`g${s.data.dailyGoalMin}`}
            label="هدف اليوم (دقائق)"
            value={s.data.dailyGoalMin}
            min={1}
            max={600}
            onCommit={(n) => save.mutate({ dailyGoalMin: n })}
          />
          <NumberField
            key={`a${s.data.activeDayMin}`}
            label="دقائق اليوم النشط"
            value={s.data.activeDayMin}
            min={1}
            max={120}
            onCommit={(n) => save.mutate({ activeDayMin: n })}
          />
          <TimeZoneField
            key={s.data.timeZone}
            value={s.data.timeZone}
            onCommit={(z) => save.mutate({ timeZone: z })}
          />
        </div>
      </section>

      <Notifications
        s={s.data}
        p={p.data}
        onEmail={(e) => save.mutate({ reminderEmail: e })}
        onChanged={() => qc.invalidateQueries({ queryKey: ["push-info"] })}
      />
      <Reminders />
      <section
        className="glass grid gap-3 rounded-[12px] p-5"
        aria-label="تثبيت التطبيق"
      >
        <h2 className="font-medium">تثبيت التطبيق</h2>
        <p className="text-sm text-muted">
          ثبّت الجرد على شاشة هاتفك ليفتح كتطبيق مستقل بملء الشاشة، ويتذكر
          الصفحات التي زرتَها عند انقطاع الاتصال.
        </p>
        <InstallApp />
      </section>
      <AppearanceSection />
      <DataSection />
    </div>
  );
}

function NumberField({
  label,
  value,
  min,
  max,
  onCommit,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onCommit: (n: number) => void;
}) {
  const [v, setV] = useState(String(value));
  const commit = () => {
    const n = Math.min(max, Math.max(min, Math.floor(Number(v) || min)));
    setV(String(n));
    if (n !== value) onCommit(n);
  };
  return (
    <label className="grid gap-1 text-xs text-faint">
      {label}
      <input
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={v}
        onChange={(e) => setV(e.target.value)}
        onBlur={commit}
        className={cn(input, "num w-36 text-fg")}
      />
    </label>
  );
}

function TimeZoneField({
  value,
  onCommit,
}: {
  value: string;
  onCommit: (z: string) => void;
}) {
  const [v, setV] = useState(value);
  const zones =
    typeof Intl.supportedValuesOf === "function"
      ? Intl.supportedValuesOf("timeZone")
      : [];
  const commit = () => {
    if (v !== value && zones.includes(v)) onCommit(v);
    else setV(value);
  };
  return (
    <label className="grid gap-1 text-xs text-faint">
      المنطقة الزمنية
      <input
        list="tzs"
        value={v}
        dir="ltr"
        onChange={(e) => setV(e.target.value)}
        onBlur={commit}
        className={cn(input, "w-56 text-fg")}
      />
      <datalist id="tzs">
        {zones.map((z) => (
          <option key={z} value={z} />
        ))}
      </datalist>
    </label>
  );
}

const b64 = (s: string) =>
  Uint8Array.from(
    atob(
      s
        .replace(/-/g, "+")
        .replace(/_/g, "/")
        .padEnd(Math.ceil(s.length / 4) * 4, "="),
    ),
    (c) => c.charCodeAt(0),
  );

function Notifications({
  s,
  p,
  onEmail,
  onChanged,
}: {
  s: Settings;
  p: PushInfo;
  onEmail: (e: string | null) => void;
  onChanged: () => void;
}) {
  // Mounted only after the settings query resolves (client side), so reading browser APIs here is safe.
  const supported =
    typeof window !== "undefined" &&
    "Notification" in window &&
    "serviceWorker" in navigator &&
    "PushManager" in window;
  const [perm, setPerm] = useState<NotificationPermission | "unsupported">(
    () => (supported ? Notification.permission : "unsupported"),
  );
  const [subscribed, setSubscribed] = useState(false);
  const [email, setEmail] = useState(s.reminderEmail ?? "");
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!supported) return;
    void navigator.serviceWorker.ready
      .then((r) => r.pushManager.getSubscription())
      .then((sub) => setSubscribed(!!sub));
  }, [supported]);

  const enable = useMutation({
    mutationFn: async () => {
      if (!p.publicKey) throw new Error("push_not_configured");
      const res = await Notification.requestPermission();
      setPerm(res);
      if (res !== "granted") throw new Error("denied");
      const reg = await navigator.serviceWorker.ready;
      const sub =
        (await reg.pushManager.getSubscription()) ??
        (await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: b64(p.publicKey),
        }));
      await call("/api/push/subscribe", "POST", sub.toJSON());
      setSubscribed(true);
    },
    onSuccess: () => {
      setMsg("فُعّلت الإشعارات على هذا الجهاز.");
      onChanged();
    },
    onError: (e: Error) =>
      setMsg(
        e.message === "denied"
          ? "رفضتَ الإذن. فعّله من إعدادات المتصفح."
          : errText(e),
      ),
  });
  const disable = useMutation({
    mutationFn: async () => {
      const sub = await (
        await navigator.serviceWorker.ready
      ).pushManager.getSubscription();
      if (sub) {
        await call("/api/push/subscribe", "DELETE", { endpoint: sub.endpoint });
        await sub.unsubscribe();
      }
      setSubscribed(false);
    },
    onSuccess: () => {
      setMsg("أُوقفت الإشعارات على هذا الجهاز.");
      onChanged();
    },
  });
  const test = useMutation({
    mutationFn: (channel: Channel) =>
      call("/api/push/test", "POST", { channel }),
    onSuccess: () => setMsg("أُرسلت رسالة تجريبية."),
    onError: (e: Error) => setMsg(errText(e)),
  });

  return (
    <section className={card} aria-label="القنوات">
      <h2 className="font-medium">قنوات التنبيه</h2>

      <div className="grid gap-2">
        <p className="text-sm">
          إشعارات المتصفح{" "}
          <span className="num text-muted">
            ({digits(p.devices)} جهاز مفعّل)
          </span>
        </p>
        {perm === "unsupported" ? (
          <p className="text-sm text-muted">
            متصفحك لا يدعم إشعارات الدفع. على iPhone ثبّت التطبيق على الشاشة
            الرئيسية أولاً.
          </p>
        ) : !p.publicKey ? (
          <p className="text-sm text-amber-700 dark:text-amber-400">
            مفاتيح VAPID غير مضبوطة على الخادم.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {subscribed ? (
              <button
                onClick={() => disable.mutate()}
                className="flex h-10 items-center gap-2 rounded-[12px] border border-line px-4 text-sm text-muted hover:text-fg"
              >
                <BellOff className="size-4" aria-hidden />
                إيقاف على هذا الجهاز
              </button>
            ) : (
              <button
                onClick={() => enable.mutate()}
                className="flex h-10 items-center gap-2 rounded-[12px] bg-primary-600 px-4 text-sm text-white hover:bg-primary-700"
              >
                <Bell className="size-4" aria-hidden />
                تفعيل على هذا الجهاز
              </button>
            )}
            <button
              onClick={() => test.mutate("push")}
              disabled={p.devices === 0}
              className="flex h-10 items-center gap-2 rounded-[12px] border border-line px-4 text-sm text-muted enabled:hover:text-fg disabled:opacity-40"
            >
              <Send className="size-4" aria-hidden />
              إشعار تجريبي
            </button>
          </div>
        )}
      </div>

      <div className="grid gap-2 border-t border-line pt-4">
        <p className="text-sm">البريد الإلكتروني</p>
        <div className="flex flex-wrap gap-2">
          <input
            type="email"
            dir="ltr"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onBlur={() => {
              const t = email.trim();
              if (t !== (s.reminderEmail ?? "")) onEmail(t || null);
            }}
            placeholder="you@example.com"
            aria-label="البريد الإلكتروني للتذكير"
            className={cn(input, "w-64")}
          />
          <button
            onClick={() => test.mutate("email")}
            disabled={!p.emailConfigured || !s.reminderEmail}
            className="flex h-10 items-center gap-2 rounded-[12px] border border-line px-4 text-sm text-muted enabled:hover:text-fg disabled:opacity-40"
          >
            <Send className="size-4" aria-hidden />
            رسالة تجريبية
          </button>
        </div>
        {!p.emailConfigured && (
          <p className="text-xs text-faint">
            البريد غير مفعّل على الخادم: أضف RESEND_API_KEY في .env.local.
          </p>
        )}
      </div>
      {msg && (
        <p
          role="status"
          className="text-sm text-primary-700 dark:text-primary-300"
        >
          {msg}
        </p>
      )}
    </section>
  );
}

function Reminders() {
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["reminders"],
    queryFn: () => call<Reminder[]>("/api/reminders", "GET"),
  });
  const refresh = () => qc.invalidateQueries({ queryKey: ["reminders"] });
  const add = useMutation({
    mutationFn: () =>
      call("/api/reminders", "POST", {
        kind: "study",
        timeLocal: "20:00",
        daysMask: ALL_DAYS,
        channel: "push",
        enabled: true,
      }),
    onSuccess: refresh,
  });
  const patch = useMutation({
    mutationFn: ({ id, ...b }: Partial<Reminder> & { id: number }) =>
      call(`/api/reminders/${id}`, "PATCH", b),
    onMutate: async ({ id, ...b }) => {
      await qc.cancelQueries({ queryKey: ["reminders"] });
      const prev = qc.getQueryData<Reminder[]>(["reminders"]);
      qc.setQueryData<Reminder[]>(["reminders"], (o) =>
        o?.map((r) => (r.id === id ? { ...r, ...b } : r)),
      );
      return { prev };
    },
    onError: (_e, _v, c) => c?.prev && qc.setQueryData(["reminders"], c.prev),
    onSettled: refresh,
  });
  const del = useMutation({
    mutationFn: (id: number) => call(`/api/reminders/${id}`, "DELETE"),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: ["reminders"] });
      const prev = qc.getQueryData<Reminder[]>(["reminders"]);
      qc.setQueryData<Reminder[]>(["reminders"], (o) =>
        o?.filter((r) => r.id !== id),
      );
      return { prev };
    },
    onError: (_e, _v, c) => c?.prev && qc.setQueryData(["reminders"], c.prev),
    onSettled: refresh,
  });

  return (
    <section className={card} aria-label="التذكيرات">
      <div className="flex items-center justify-between">
        <h2 className="font-medium">التذكيرات</h2>
        <button
          onClick={() => add.mutate()}
          className="flex h-9 items-center gap-1.5 rounded-[12px] border border-line px-4 text-sm hover:bg-black/4"
        >
          <Plus className="size-4" aria-hidden />
          تذكير جديد
        </button>
      </div>
      {!data?.length ? (
        <p className="rounded-[12px] border border-dashed border-line p-4 text-center text-sm text-faint">
          لا تذكيرات. أضف واحداً ليصلك تنبيه في الوقت الذي تختاره.
        </p>
      ) : (
        <ul className="grid gap-3">
          {data.map((r) => (
            <li
              key={r.id}
              className="grid gap-3 rounded-[12px] border border-line bg-bg p-3"
            >
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={r.kind}
                  aria-label="نوع التذكير"
                  onChange={(e) =>
                    patch.mutate({
                      id: r.id,
                      kind: e.target.value as ReminderKind,
                    })
                  }
                  className={cn(input, "w-44")}
                >
                  {(Object.keys(KIND_LABELS) as ReminderKind[]).map((k) => (
                    <option key={k} value={k}>
                      {KIND_LABELS[k]}
                    </option>
                  ))}
                </select>
                <input
                  type="time"
                  value={r.timeLocal}
                  aria-label="الوقت"
                  onChange={(e) =>
                    e.target.value &&
                    patch.mutate({ id: r.id, timeLocal: e.target.value })
                  }
                  className={cn(input, "num")}
                />
                <select
                  value={r.channel}
                  aria-label="القناة"
                  onChange={(e) =>
                    patch.mutate({
                      id: r.id,
                      channel: e.target.value as Channel,
                    })
                  }
                  className={cn(input, "w-32")}
                >
                  <option value="push">إشعار</option>
                  <option value="email">بريد</option>
                </select>
                <label className="ms-auto flex cursor-pointer items-center gap-2 text-sm text-muted">
                  <input
                    type="checkbox"
                    checked={r.enabled}
                    onChange={(e) =>
                      patch.mutate({ id: r.id, enabled: e.target.checked })
                    }
                    className="accent-primary-600"
                  />
                  مفعّل
                </label>
                <button
                  onClick={() => del.mutate(r.id)}
                  aria-label="حذف التذكير"
                  className="grid size-9 place-items-center rounded-[9px] text-faint hover:bg-red-500/10 hover:text-red-600"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
              <div
                className="flex flex-wrap gap-1.5"
                role="group"
                aria-label="أيام التذكير"
              >
                {DAYS.map((d, i) => (
                  <button
                    key={d}
                    aria-pressed={hasDay(r.daysMask, i)}
                    onClick={() => {
                      const m = toggleDay(r.daysMask, i);
                      if (m > 0) patch.mutate({ id: r.id, daysMask: m });
                    }}
                    className={cn(
                      "h-8 rounded-[12px] border px-3 text-xs transition",
                      hasDay(r.daysMask, i)
                        ? "border-primary-600 bg-primary-600 text-white"
                        : "border-line text-muted",
                    )}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
