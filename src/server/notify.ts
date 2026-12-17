import "server-only";
import * as webpush from "web-push";
import { isAllowedPushEndpoint } from "@/lib/push-endpoints";
import { listSubs, removeSub } from "./repo/reminders";

export interface Message {
  title: string;
  body: string;
  url: string;
}

export const pushConfigured = () =>
  !!(process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY);
export const emailConfigured = () => !!process.env.RESEND_API_KEY;

/** Send to every saved device. Dead subscriptions (404/410) are removed. Returns how many were delivered. */
export async function sendPush(m: Message): Promise<number> {
  if (!pushConfigured()) throw new Error("push_not_configured");
  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT ?? "mailto:noreply@example.com",
    process.env.VAPID_PUBLIC_KEY!,
    process.env.VAPID_PRIVATE_KEY!,
  );
  let ok = 0;
  await Promise.all(
    (await listSubs()).map(async (s) => {
      if (!isAllowedPushEndpoint(s.endpoint)) { (await removeSub(s.endpoint)); return; } // legacy/untrusted row: never contact it
      try {
        await webpush.sendNotification(
          { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
          JSON.stringify(m),
          { TTL: 3600 },
        );
        ok++;
      } catch (e) {
        const code = (e as { statusCode?: number }).statusCode;
        if (code === 404 || code === 410) (await removeSub(s.endpoint));
      }
    }),
  );
  return ok;
}

/** Email through Resend's HTTP API (no SDK). */
/** `appUrl` must come from configuration (APP_URL), never from request headers; without it the email has no link. */
export async function sendEmail(
  to: string,
  m: Message,
  appUrl: string | null,
): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  if (!key) throw new Error("email_not_configured");
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.RESEND_FROM ?? "Jard <onboarding@resend.dev>",
      to: [to],
      subject: m.title,
      html: `<div dir="rtl" style="font-family:sans-serif"><h2>${esc(m.title)}</h2><p>${esc(m.body)}</p>${appUrl ? `<p><a href="${esc(appUrl.replace(/\/$/, "") + m.url)}">افتح الجرد</a></p>` : ""}</div>`,
    }),
  });
  if (!res.ok) throw new Error(`resend_${res.status}`);
}

const esc = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );
