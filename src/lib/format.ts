/** Western digits by default; switchable later via settings (digits: "latn" | "arab"). */
export type DigitMode = "latn" | "arab";
let mode: DigitMode = "latn";
export const setDigitMode = (m: DigitMode) => (mode = m);

const toArab = (s: string) => s.replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[+d]);
export const digits = (s: string | number) => (mode === "arab" ? toArab(String(s)) : String(s));

export function clock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, "0");
  return digits(h ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`);
}

export function minutes(min: number | null): string {
  if (min == null) return "—";
  if (min < 60) return digits(`${Math.round(min)} د`);
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  return digits(m ? `${h} س ${m} د` : `${h} س`);
}
