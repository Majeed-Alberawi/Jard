import "server-only";

/**
 * CSRF guard for state-changing routes. Rejects cross-site requests and non-JSON bodies
 * (a cross-site form post cannot send application/json without a CORS preflight, which we never grant).
 */
export function isSameOriginJson(req: Request): boolean {
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") return false;
  const origin = req.headers.get("origin");
  if (origin) {
    try {
      if (new URL(origin).host !== req.headers.get("host")) return false;
    } catch {
      return false;
    }
  }
  return (req.headers.get("content-type") ?? "").toLowerCase().startsWith("application/json");
}
