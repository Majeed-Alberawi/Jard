/** Persist playback position. keepalive/sendBeacon so closing the tab never loses progress. */
export function savePositionNow(videoId: number, positionSec: number, beacon = false) {
  const url = `/api/videos/${videoId}/position`;
  const body = JSON.stringify({ positionSec: Math.max(0, Math.floor(positionSec)) });
  if (beacon && typeof navigator !== "undefined" && navigator.sendBeacon) {
    navigator.sendBeacon(url, new Blob([body], { type: "application/json" }));
    return;
  }
  void fetch(url, { method: "POST", body, headers: { "Content-Type": "application/json" }, keepalive: true }).catch(() => {});
}
