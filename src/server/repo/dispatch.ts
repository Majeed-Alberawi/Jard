import "server-only";
import { buildMessage, isDue, localParts } from "@/lib/reminders";
import { sendEmail, sendPush } from "@/server/notify";
import { getSettings, getReminderEmail } from "./state";
import { listReminders, lastSent, markSent } from "./reminders";
import { today } from "./today";

export interface DispatchResult {
  id: number;
  kind: string;
  channel: string;
  status: "sent" | "skipped" | "failed";
  reason?: string;
}

/** Called by the scheduler (cron) every few minutes. Sends each due reminder at most once per local day. */
export async function dispatchDue(
  timeZone: string,
  appUrl: string | null,
  now = new Date(),
): Promise<DispatchResult[]> {
  const out: DispatchResult[] = [];
  const all = await listReminders();
  const sent = await Promise.all(all.map((r) => lastSent(r.id)));
  const due = all.filter((r, i) => isDue(r, now, timeZone, sent[i]));
  if (!due.length) return out;
  const t = await today(timeZone, now);
  const ctx = {
    goalMin: t.goalMin,
    todayMin: t.todaySec / 60,
    reviewsDue: t.reviewsDue,
    streak: t.streaks.current,
    activeDayMin: (await getSettings()).activeDayMin,
  };
  const date = localParts(now, timeZone).date;

  for (const r of due) {
    const msg = buildMessage(r.kind, ctx);
    if (!msg) {
      await markSent(r.id, date); // nothing to say today; don't re-evaluate every minute
      out.push({
        id: r.id,
        kind: r.kind,
        channel: r.channel,
        status: "skipped",
        reason: "nothing_to_report",
      });
      continue;
    }
    try {
      if (r.channel === "push") {
        const n = await sendPush(msg);
        if (n === 0) throw new Error("no_devices");
      } else {
        const to = await getReminderEmail();
        if (!to) throw new Error("no_email");
        await sendEmail(to, msg, appUrl);
      }
      await markSent(r.id, date);
      out.push({ id: r.id, kind: r.kind, channel: r.channel, status: "sent" });
    } catch (e) {
      // Not marked sent: the next run inside the grace window retries.
      out.push({
        id: r.id,
        kind: r.kind,
        channel: r.channel,
        status: "failed",
        reason: (e as Error).message,
      });
    }
  }
  return out;
}
