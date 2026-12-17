"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Pause, Play, SkipBack, SkipForward } from "lucide-react";
import { cn } from "@/lib/cn";
import { clock } from "@/lib/format";

const REEL_SPOKES = [0, 60, 120, 180, 240, 300] as const;
const TAPE_WINDOW_DIVIDERS = [0, 1, 2, 3, 4] as const;
const TEXTURE =
  "url(\"data:image/svg+xml,%3Csvg width='180' height='180' viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.92' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";
const BTN =
  "grid aspect-square cursor-pointer place-items-center rounded-full border text-[#fdfdfc] transition-[background-color,opacity,transform] duration-150 ease-out active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-45 disabled:active:scale-100 motion-reduce:duration-[0.01ms]";

export interface CassettePlayerProps {
  title: string;
  /** Small kicker on the label (e.g. "الجرد"). */
  kicker?: string;
  /** Track position, e.g. "٣ / ٨". */
  counter?: string;
  currentTime: number;
  duration: number;
  playing: boolean;
  /** Playback speed chip text, e.g. "1.5×". Tapping cycles speed. */
  speedLabel?: string;
  /** Selectable speeds shown in a list when the speed chip is tapped. */
  speeds?: readonly number[];
  speed?: number;
  formatSpeed?: (n: number) => string;
  onSelectSpeed?: (n: number) => void;
  onToggle: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  /** `commit` is false while dragging and true on release/keyboard. */
  onSeek: (sec: number, commit: boolean) => void;
  className?: string;
}

function Reel({ className }: { className: string }) {
  return (
    <div className={cn("absolute top-1/2 z-3 aspect-square w-[78cqh] -translate-x-1/2 -translate-y-1/2", className)}>
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        className="cassette-reel absolute inset-0 origin-center rounded-full will-change-transform"
        style={{ animationPlayState: "var(--reel-state)" }}
      >
        <circle cx="50" cy="50" r="48" fill="#d9d2c3" />
        {REEL_SPOKES.map((r) => (
          <path
            key={r}
            d="M46 3h8v9a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2z"
            fill="#1b1a18"
            stroke="#11100f"
            strokeWidth={1.25}
            strokeLinejoin="round"
            transform={`rotate(${r} 50 50)`}
          />
        ))}
        <circle cx="50" cy="50" r="48" fill="none" stroke="#1b1a18" strokeWidth={3} />
      </svg>
    </div>
  );
}

function Screw({ className }: { className: string }) {
  const slot = "absolute top-1/2 right-[18%] left-[18%] h-[14%] -translate-y-1/2 rounded-full bg-[#1d1d1b] shadow-[inset_0_1px_1px_rgba(0,0,0,0.82),0_1px_rgba(255,255,255,0.1)]";
  return (
    <div
      aria-hidden="true"
      className={cn(
        "absolute z-3 aspect-square w-[3.3%] rounded-full border border-[#060606] bg-[radial-gradient(circle_at_36%_30%,#5f5f5c,#30302e_48%,#171716_78%)] shadow-[inset_0_1px_1px_rgba(255,255,255,0.26),0_1px_1px_rgba(0,0,0,0.38)]",
        className,
      )}
    >
      <span className={cn(slot, "rotate-45")} />
      <span className={cn(slot, "-rotate-45")} />
    </div>
  );
}

/**
 * Cassette-styled player surface. Purely presentational: the parent owns the audio engine
 * (here a hidden YouTube player) and feeds time / state in. Always LTR so tape and scrubber
 * read like the real object, even inside the RTL app.
 */
export function CassettePlayer({
  title, kicker = "الجرد", counter, currentTime, duration, playing, speedLabel,
  speeds, speed, formatSpeed = String, onSelectSpeed, onToggle, onPrev, onNext, onSeek, className,
}: CassettePlayerProps) {
  const progress = duration > 0 ? Math.min(Math.max(currentTime / duration, 0), 1) : 0;
  const max = Math.max(duration, 1);
  const [menu, setMenu] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!menu) return;
    const away = (e: PointerEvent) => { if (!wrap.current?.contains(e.target as Node)) setMenu(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setMenu(false); };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("keydown", esc); };
  }, [menu]);

  return (
    <div ref={wrap} dir="ltr" className={cn("relative w-full [container-type:inline-size]", className)}>
      <div
        className="dark relative aspect-[1.58] w-full overflow-hidden rounded-[9px] border border-[#050505] bg-[linear-gradient(165deg,#373735_0%,#20201f_52%,#0e0e0d_100%)] shadow-[0_18px_32px_rgba(0,0,0,0.24),0_6px_12px_rgba(0,0,0,0.18),inset_0_2px_1px_rgba(255,255,255,0.2),inset_0_-3px_3px_rgba(0,0,0,0.74)]"
        style={
          {
            "--left-tape-scale": 1 - progress * 0.4,
            "--right-tape-scale": 0.6 + progress * 0.4,
            "--reel-state": playing ? "running" : "paused",
          } as React.CSSProperties
        }
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-1.5 rounded-[5px] border border-white/[0.12] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.62)]" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 mix-blend-multiply" style={{ backgroundImage: TEXTURE }} />
        <Screw className="top-[4%] left-[2.53%]" />
        <Screw className="top-[4%] right-[2.53%]" />
        <Screw className="bottom-[4%] left-[2.53%]" />
        <Screw className="right-[2.53%] bottom-[4%]" />

        {/* Paper label */}
        <div className="absolute top-[9.5%] right-[8.5%] bottom-[24%] left-[8.5%] z-1 overflow-clip rounded-[3px] border-4 border-transparent bg-[#efe6d2] text-[#25211d] shadow-[inset_0_0_12px_rgba(92,74,49,0.12)] [container-type:inline-size] [overflow-clip-margin:border-box]">
          <div className="relative z-2 mx-3 mt-3 flex items-stretch justify-between gap-2">
            <div className="grid min-w-0 content-between gap-y-1.5">
              <span className="font-mono text-[clamp(8px,2.5cqw,11px)] font-bold uppercase leading-none tracking-[0.12em] opacity-80">{kicker}</span>
              <span dir="auto" className="block truncate font-sans text-[clamp(12px,4.4cqw,19px)] font-semibold leading-tight">{title}</span>
            </div>
            <div className="grid shrink-0 content-between justify-items-end gap-y-1.5 font-mono font-bold uppercase leading-none">
              {onSelectSpeed && speeds ? (
                <button
                  type="button"
                  onClick={() => setMenu((v) => !v)}
                  aria-label="سرعة التشغيل"
                  aria-haspopup="listbox"
                  aria-expanded={menu}
                  className="rounded-full bg-[#25211d] px-2 py-1 text-[clamp(8px,2.6cqw,11px)] tracking-[0.06em] text-[#efe6d2] outline-offset-2 focus-visible:outline-2 focus-visible:outline-[#25211d]"
                >
                  {speedLabel}
                </button>
              ) : <span />}
              {counter && <span className="text-[clamp(7px,2.2cqw,10px)] tracking-[0.08em] opacity-70">{counter}</span>}
            </div>
          </div>

          {/* Tape window */}
          <div className="relative mt-3 h-[34%]">
            <div aria-hidden="true" className="absolute -inset-x-1 top-1/2 grid h-[58%] -translate-y-1/2 grid-rows-3 gap-y-1">
              <span className="bg-primary-500" />
              <span className="bg-amber-500" />
              <span className="bg-teal-500" />
            </div>
            <div className="absolute inset-y-0 inset-x-[17.5%] z-3 overflow-hidden rounded-full bg-[#1b1a18] bg-[linear-gradient(rgba(255,255,255,0.13),transparent_45%)] shadow-[0_0_0_4px_rgba(239,230,210,0.6),inset_0_3px_8px_rgba(0,0,0,0.58)] [container-type:size]">
              <div
                aria-hidden="true"
                className="absolute top-[12%] right-[28%] bottom-[12%] left-[28%] z-2 flex items-center justify-evenly overflow-hidden rounded-[3px] border-2 border-[#11100f] bg-[#393631] bg-[linear-gradient(to_bottom,rgba(255,255,255,0.1),transparent_42%)] shadow-[inset_0_3px_6px_rgba(0,0,0,0.72),0_0_0_2px_rgba(255,255,255,0.08)]"
              >
                <span className="absolute top-1/2 left-[calc(50cqh-28cqw)] aspect-square h-[360%] -translate-x-1/2 -translate-y-1/2 scale-[var(--left-tape-scale)] rounded-full border border-[#0d0a08] bg-[repeating-radial-gradient(circle,#050505_0_2px,#171717_2px_4px)] shadow-[inset_0_0_5px_rgba(0,0,0,0.7)] transition-transform duration-500 ease-linear will-change-transform motion-reduce:transition-none" />
                <span className="absolute top-1/2 left-[calc(72cqw-50cqh)] aspect-square h-[360%] -translate-x-1/2 -translate-y-1/2 scale-[var(--right-tape-scale)] rounded-full border border-[#0d0a08] bg-[repeating-radial-gradient(circle,#050505_0_2px,#171717_2px_4px)] shadow-[inset_0_0_5px_rgba(0,0,0,0.7)] transition-transform duration-500 ease-linear will-change-transform motion-reduce:transition-none" />
                {TAPE_WINDOW_DIVIDERS.map((d) => <span key={d} className="relative z-1 h-[42%] w-0.5 bg-[rgba(224,215,195,0.28)]" />)}
              </div>
              <Reel className="left-[50cqh]" />
              <Reel className="left-[calc(100%-50cqh)]" />
            </div>
          </div>

          {/* Scrubber + time */}
          <div className="absolute right-3 bottom-2.5 left-3 z-5 grid gap-y-0.5">
            <input
              type="range"
              min={0}
              max={max}
              step={1}
              value={Math.min(currentTime, max)}
              disabled={duration <= 0}
              onChange={(e) => onSeek(Number(e.target.value), false)}
              onPointerUp={(e) => onSeek(Number(e.currentTarget.value), true)}
              onKeyUp={(e) => onSeek(Number(e.currentTarget.value), true)}
              aria-label={`التقدم في ${title}`}
              aria-valuetext={`${clock(currentTime)} من ${clock(duration)}`}
              className={cn(
                "h-6 w-full cursor-pointer touch-none appearance-none bg-transparent disabled:cursor-default",
                "[&::-webkit-slider-runnable-track]:h-[3px] [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:[background:var(--track)]",
                "[&::-moz-range-track]:h-[3px] [&::-moz-range-track]:rounded-full [&::-moz-range-track]:[background:var(--track)]",
                "[&::-webkit-slider-thumb]:-mt-[5px] [&::-webkit-slider-thumb]:size-[13px] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-[#efe6d2] [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-[0_1px_4px_rgba(37,33,29,0.38)]",
                "[&::-moz-range-thumb]:size-[13px] [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-[#efe6d2] [&::-moz-range-thumb]:bg-white",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25211d]",
              )}
              style={{
                "--track": `linear-gradient(to right,#25211d ${progress * 100}%,rgba(37,33,29,0.28) ${progress * 100}%)`,
              } as React.CSSProperties}
            />
            <div className="num flex items-baseline justify-between font-sans text-xs leading-4 tabular-nums">
              <span><span className="sr-only">المنقضي </span>{clock(currentTime)}</span>
              <span><span className="sr-only">المدة </span>{clock(duration)}</span>
            </div>
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute -inset-1 z-10 rounded-[inherit] border-4 border-[rgba(239,230,210,0.5)]" />
        </div>

        {/* Transport keys */}
        <div className="absolute right-[27%] bottom-[3.5%] left-[27%] z-4 grid h-[16%] grid-cols-[1fr_auto_1fr] place-items-center gap-x-[clamp(6px,1.5cqw,10px)] bg-[color-mix(in_srgb,#63635e_20%,transparent)] px-[12%] shadow-[inset_0_3px_8px_rgba(0,0,0,0.5)] [clip-path:polygon(13%_0,87%_0,100%_100%,0_100%)]">
          <button type="button" aria-label="السابق" onClick={onPrev} disabled={!onPrev}
            className={cn(BTN, "w-[clamp(24px,6.5cqw,32px)] border-[#82827c] bg-[#63635e] shadow-[0_2px_5px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.2)] hover:bg-[#7c7b74]")}>
            <SkipBack aria-hidden className="size-4 fill-current" />
          </button>
          <button type="button" aria-label={playing ? "إيقاف مؤقت" : "تشغيل"} onClick={onToggle}
            className={cn(BTN, "w-[clamp(30px,8.2cqw,43px)] border-[#bcbbb5]/50 bg-[#8d8d86] shadow-[0_3px_8px_rgba(0,0,0,0.32),inset_0_1px_0_rgba(255,255,255,0.25)] hover:bg-[#82827c]")}>
            {playing ? <Pause aria-hidden className="size-[18px] fill-current" /> : <Play aria-hidden className="size-[18px] fill-current" />}
          </button>
          <button type="button" aria-label="التالي" onClick={onNext} disabled={!onNext}
            className={cn(BTN, "w-[clamp(24px,6.5cqw,32px)] border-[#82827c] bg-[#63635e] shadow-[0_2px_5px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.2)] hover:bg-[#7c7b74]")}>
            <SkipForward aria-hidden className="size-4 fill-current" />
          </button>
        </div>
      </div>
      {menu && speeds && onSelectSpeed && (
        <ul role="listbox" aria-label="سرعة التشغيل" className="absolute top-[18%] right-[10%] z-20 grid min-w-24 gap-0.5 rounded-xl border border-white/15 bg-[#1b1a18] p-1 font-mono text-sm text-[#efe6d2] shadow-[0_10px_24px_rgba(0,0,0,0.45)]">
          {speeds.map((n) => (
            <li key={n} role="option" aria-selected={n === speed}>
              <button type="button" onClick={() => { onSelectSpeed(n); setMenu(false); }} className="flex h-9 w-full items-center justify-between gap-3 rounded-lg px-3 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white">
                <span>{formatSpeed(n)}</span>
                {n === speed && <Check aria-hidden className="size-4" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
