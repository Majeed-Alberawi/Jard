"use client";

import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Headphones, Pause, Play, RotateCcw, RotateCw, Video, Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/cn";
import { clock, digits } from "@/lib/format";
import { SPEEDS, usePlayer } from "./store";
import { loadYouTube, type YTPlayer } from "./youtube";
import { savePositionNow } from "./position";

const SAVE_EVERY_MS = 5000;

export function VideoPlayer({ videoId, youtubeId, title, startSec }: { videoId: number; youtubeId: string; title: string; startSec: number }) {
  const host = useRef<HTMLDivElement>(null);
  const yt = useRef<YTPlayer | null>(null);
  const pos = useRef(startSec);
  const dirty = useRef(false);
  const watched = useRef(0); // seconds actually played since last save
  const qc = useQueryClient();
  const [error, setError] = useState(false);
  const [muted, setMuted] = useState(false);
  const { playing, positionSec, durationSec, speed, listenOnly, set } = usePlayer();

  const flush = (beacon = false) => {
    if (!dirty.current) return;
    dirty.current = false;
    const delta = Math.floor(watched.current);
    watched.current -= delta;
    savePositionNow(videoId, pos.current, beacon, delta);
  };

  useEffect(() => {
    let dead = false;
    let tick: ReturnType<typeof setInterval> | undefined;
    set({ videoId, positionSec: startSec, durationSec: 0, playing: false, ended: false });

    loadYouTube()
      .then((YT) => {
        if (dead || !host.current) return;
        const mount = document.createElement("div");
        host.current.replaceChildren(mount);
        yt.current = new YT.Player(mount, {
          videoId: youtubeId,
          playerVars: { origin: window.location.origin, start: Math.floor(startSec), rel: 0, playsinline: 1, modestbranding: 1, hl: "ar", cc_lang_pref: "ar" },
          events: {
            onReady: (e: { target: YTPlayer }) => {
              e.target.setPlaybackRate(usePlayer.getState().speed);
              set({ durationSec: e.target.getDuration() });
            },
            onStateChange: (e: { data: number }) => {
              const isPlaying = e.data === YT.PlayerState.PLAYING;
              set({ playing: isPlaying, durationSec: yt.current?.getDuration() ?? 0 });
              if (e.data === YT.PlayerState.ENDED) set({ ended: true });
              if (e.data === YT.PlayerState.PAUSED || e.data === YT.PlayerState.ENDED) {
                pos.current = yt.current?.getCurrentTime() ?? pos.current;
                dirty.current = true;
                flush();
                void qc.invalidateQueries({ queryKey: ["video", videoId] });
              }
            },
            onError: () => setError(true),
          },
        });
        set({
          seekFn: (s: number) => {
            yt.current?.seekTo(s, true);
            pos.current = s;
            set({ positionSec: s });
            dirty.current = true;
          },
        });
        tick = setInterval(() => {
          const p = yt.current;
          if (!p || typeof p.getCurrentTime !== "function") return;
          if (usePlayer.getState().playing) {
            pos.current = p.getCurrentTime();
            dirty.current = true;
            watched.current += 0.5;
            set({ positionSec: pos.current });
          }
        }, 500);
      })
      .catch(() => !dead && setError(true));

    // Save every 5 s while playing.
    const saver = setInterval(() => usePlayer.getState().playing && flush(), SAVE_EVERY_MS);
    const onHide = () => {
      if (yt.current && typeof yt.current.getCurrentTime === "function") {
        pos.current = yt.current.getCurrentTime();
        dirty.current = true;
      }
      flush(true);
    };
    window.addEventListener("pagehide", onHide);
    document.addEventListener("visibilitychange", () => document.visibilityState === "hidden" && onHide());

    return () => {
      dead = true;
      clearInterval(tick);
      clearInterval(saver);
      window.removeEventListener("pagehide", onHide);
      onHide();
      yt.current?.destroy();
      yt.current = null;
      set({ seekFn: null, playing: false });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videoId, youtubeId]);

  const toggle = () => {
    const p = yt.current;
    if (!p) return;
    usePlayer.getState().playing ? p.pauseVideo() : p.playVideo();
  };
  const skip = (d: number) => {
    const p = yt.current;
    if (!p) return;
    const next = Math.max(0, p.getCurrentTime() + d);
    usePlayer.getState().seek(next);
  };
  const setSpeed = (s: number) => {
    set({ speed: s });
    yt.current?.setPlaybackRate(s);
  };
  const stepSpeed = (dir: 1 | -1) => {
    const i = SPEEDS.findIndex((s) => s === usePlayer.getState().speed);
    const n = SPEEDS[Math.min(SPEEDS.length - 1, Math.max(0, (i < 0 ? 1 : i) + dir))];
    setSpeed(n);
  };
  const toggleMute = () => {
    const p = yt.current;
    if (!p) return;
    p.isMuted() ? (p.unMute(), setMuted(false)) : (p.mute(), setMuted(true));
  };

  // Keyboard shortcuts.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input,textarea,select,[contenteditable=true]") || e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === " " || k === "k") (e.preventDefault(), toggle());
      else if (k === "j") skip(-10);
      else if (k === "l") skip(10);
      else if (k === "arrowleft") (e.preventDefault(), skip(-5));
      else if (k === "arrowright") (e.preventDefault(), skip(5));
      else if (k === "]") stepSpeed(1);
      else if (k === "[") stepSpeed(-1);
      else if (k === "m") toggleMute();
      else if (k === "a") set({ listenOnly: !usePlayer.getState().listenOnly });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Media Session: lock-screen / headset controls where the platform allows background audio.
  useEffect(() => {
    if (!("mediaSession" in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({ title, artist: "الجرد", artwork: [{ src: `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`, sizes: "480x360" }] });
    navigator.mediaSession.setActionHandler("play", () => yt.current?.playVideo());
    navigator.mediaSession.setActionHandler("pause", () => yt.current?.pauseVideo());
    navigator.mediaSession.setActionHandler("seekbackward", () => skip(-10));
    navigator.mediaSession.setActionHandler("seekforward", () => skip(10));
    return () => {
      for (const a of ["play", "pause", "seekbackward", "seekforward"] as const) navigator.mediaSession.setActionHandler(a, null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, youtubeId]);

  const pct = durationSec ? Math.min(100, (positionSec / durationSec) * 100) : 0;

  return (
    <section aria-label="المشغّل" className="grid gap-3">
      <div className={cn("overflow-hidden rounded-[12px] bg-black shadow-lift transition-[height,opacity] duration-300", listenOnly ? "h-0 opacity-0" : "aspect-video")}>
        <div ref={host} className="size-full [&_iframe]:size-full" />
      </div>
      {error && (
        <p role="alert" className="glass rounded-[12px] p-4 text-sm">
          تعذّر تحميل مشغّل يوتيوب. تأكد من الاتصال، أو{" "}
          <a className="text-primary-700 underline dark:text-primary-300" href={`https://www.youtube.com/watch?v=${youtubeId}`} target="_blank" rel="noreferrer">
            افتح الفيديو في يوتيوب
          </a>
          .
        </p>
      )}
      {listenOnly && (
        <div className="glass grid place-items-center gap-1 rounded-[12px] px-4 py-8 text-center">
          <Headphones className="size-8 text-primary-600" aria-hidden />
          <p className="text-sm text-muted">وضع الاستماع فقط — الصوت يعمل والفيديو مخفي</p>
        </div>
      )}

      <div className="glass-strong grid gap-3 rounded-[12px] p-4">
        <div className="flex items-center gap-3 text-xs text-muted num">
          <span>{clock(positionSec)}</span>
          <input
            type="range"
            min={0}
            max={Math.max(1, Math.floor(durationSec))}
            value={Math.floor(positionSec)}
            onChange={(e) => usePlayer.getState().seek(Number(e.target.value))}
            aria-label="موضع التشغيل"
            aria-valuetext={clock(positionSec)}
            className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full accent-primary-600"
            style={{ background: `linear-gradient(to left, var(--primary-500) ${pct}%, rgb(120 110 100 / .25) 0)` , direction: "rtl" }}
          />
          <span>{clock(durationSec)}</span>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1">
            <IconBtn label="رجوع ١٠ ثوانٍ (J)" onClick={() => skip(-10)}><RotateCcw className="size-5" /></IconBtn>
            <button
              onClick={toggle}
              aria-label={playing ? "إيقاف مؤقت (Space)" : "تشغيل (Space)"}
              className="grid size-12 place-items-center rounded-[12px] bg-primary-600 text-white shadow-soft transition active:scale-95 hover:bg-primary-700"
            >
              {playing ? <Pause className="size-5 fill-current" /> : <Play className="size-5 translate-x-[-1px] fill-current" />}
            </button>
            <IconBtn label="تقديم ١٠ ثوانٍ (L)" onClick={() => skip(10)}><RotateCw className="size-5" /></IconBtn>
            <IconBtn label={muted ? "إلغاء الكتم (M)" : "كتم (M)"} onClick={toggleMute}>{muted ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}</IconBtn>
          </div>
          <div className="flex items-center gap-2">
            <div className="glass flex rounded-[12px] p-0.5" role="group" aria-label="سرعة التشغيل">
              {SPEEDS.map((s) => (
                <button
                  key={s}
                  onClick={() => setSpeed(s)}
                  aria-pressed={speed === s}
                  className={cn("h-8 rounded-[9px] px-2 text-xs num transition", speed === s ? "bg-primary-600 text-white" : "text-muted hover:text-fg")}
                >
                  {digits(s)}×
                </button>
              ))}
            </div>
            <button
              onClick={() => set({ listenOnly: !listenOnly })}
              aria-pressed={listenOnly}
              aria-label="وضع الاستماع فقط (A)"
              className={cn("flex h-10 items-center gap-1.5 rounded-[12px] border px-3 text-sm transition", listenOnly ? "border-primary-500 bg-primary-500/12 text-primary-700 dark:text-primary-300" : "border-line text-muted")}
            >
              {listenOnly ? <Headphones className="size-4" /> : <Video className="size-4" />}
              <span className="hidden sm:inline">{listenOnly ? "استماع" : "مشاهدة"}</span>
            </button>
          </div>
        </div>
        <p className="hidden text-xs text-faint md:block">
          اختصارات: Space/K تشغيل · J/L ١٠ث · ←/→ ٥ث · [ ] السرعة · M كتم · A استماع فقط
        </p>
      </div>
    </section>
  );
}

function IconBtn({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} aria-label={label} className="grid size-10 place-items-center rounded-[12px] text-muted transition hover:bg-primary-500/10 hover:text-fg active:scale-95">
      {children}
    </button>
  );
}
