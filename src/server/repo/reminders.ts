import "server-only";
import { sqlite } from "@/db/client";
import type { Channel, ReminderKind } from "@/lib/reminders";

export interface Reminder {
  id: number;
  kind: ReminderKind;
  timeLocal: string;
  daysMask: number;
  channel: Channel;
  enabled: boolean;
}

const map = (r: Record<string, unknown>): Reminder => ({
  id: r.id as number,
  kind: r.kind as ReminderKind,
  timeLocal: r.time_local as string,
  daysMask: r.days_mask as number,
  channel: r.channel as Channel,
  enabled: !!r.enabled,
});

export const listReminders = async (): Promise<Reminder[]> =>
  ((await sqlite().prepare("SELECT * FROM reminders ORDER BY time_local, id").all()) as Record<string, unknown>[]).map(map);

export async function createReminder(p: Omit<Reminder, "id">): Promise<Reminder> {
  const r = await sqlite()
    .prepare("INSERT INTO reminders(kind, time_local, days_mask, channel, enabled) VALUES(?,?,?,?,?)")
    .run(p.kind, p.timeLocal, p.daysMask, p.channel, p.enabled ? 1 : 0);
  return map((await sqlite().prepare("SELECT * FROM reminders WHERE id=?").get(r.lastInsertRowid)) as Record<string, unknown>);
}

export async function updateReminder(id: number, p: Partial<Omit<Reminder, "id">>): Promise<boolean> {
  const cols: Record<string, string> = { kind: "kind", timeLocal: "time_local", daysMask: "days_mask", channel: "channel", enabled: "enabled" };
  const sets: string[] = [];
  const vals: unknown[] = [];
  for (const [k, v] of Object.entries(p)) {
    if (v === undefined || !cols[k]) continue;
    sets.push(`${cols[k]}=?`);
    vals.push(typeof v === "boolean" ? (v ? 1 : 0) : v);
  }
  if (!sets.length) return true;
  return (await sqlite().prepare(`UPDATE reminders SET ${sets.join(", ")} WHERE id=?`).run(...vals, id)).changes > 0;
}

export const deleteReminder = async (id: number) => (await sqlite().prepare("DELETE FROM reminders WHERE id=?").run(id)).changes > 0;

// --- "already sent today" markers (kept in settings to avoid a schema change)
const sentKey = (id: number) => `reminder_sent_${id}`;
export async function lastSent(id: number): Promise<string | null> {
  const r = (await sqlite().prepare("SELECT value FROM settings WHERE key=?").get(sentKey(id))) as { value: string } | undefined;
  return r?.value ?? null;
}
export async function markSent(id: number, date: string) {
  await sqlite().prepare("INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").run(sentKey(id), date);
}

// --- push subscriptions
export interface PushSub { endpoint: string; p256dh: string; auth: string }
export const listSubs = async (): Promise<PushSub[]> => (await sqlite().prepare("SELECT endpoint, p256dh, auth FROM push_subscriptions").all()) as unknown as PushSub[];
export async function saveSub(s: PushSub, now = new Date()) {
  await sqlite()
    .prepare("INSERT INTO push_subscriptions(endpoint,p256dh,auth,created_at) VALUES(?,?,?,?) ON CONFLICT(endpoint) DO UPDATE SET p256dh=excluded.p256dh, auth=excluded.auth")
    .run(s.endpoint, s.p256dh, s.auth, now.toISOString());
}
export const removeSub = async (endpoint: string) => (await sqlite().prepare("DELETE FROM push_subscriptions WHERE endpoint=?").run(endpoint)).changes > 0;
