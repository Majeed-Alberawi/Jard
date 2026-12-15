/**
 * Local scheduler: pings /api/cron/reminders every minute. For production use a real scheduler
 * (system cron, Vercel Cron, ...) hitting the same endpoint with the same bearer token.
 *   npm run cron            (reads CRON_SECRET and APP_URL from .env.local / the environment)
 */
import fs from "node:fs";

for (const line of fs.existsSync(".env.local") ? fs.readFileSync(".env.local", "utf8").split("\n") : []) {
  const m = line.match(/^([A-Z_]+)=(.*)$/);
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
}
const url = `${process.env.APP_URL ?? "http://localhost:3000"}/api/cron/reminders`;

async function tick() {
  try {
    const res = await fetch(url, { headers: { Authorization: `Bearer ${process.env.CRON_SECRET ?? ""}` } });
    const body = (await res.json()) as { results?: unknown[] };
    if (!res.ok || body.results?.length) console.log(new Date().toISOString(), res.status, JSON.stringify(body));
  } catch (e) {
    console.error(new Date().toISOString(), "cron request failed:", (e as Error).message);
  }
}
void tick();
setInterval(tick, 60_000);
