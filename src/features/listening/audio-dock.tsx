"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { ListMusic, Pause, Play, SkipBack, SkipForward, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { clock, digits } from "@/lib/format";
import { loadYouTube, type YTPlayer } from "@/features/player/youtube";
import { savePositionNow } from "@/features/player/position";
import { useQueue } from "./queue";

const SPEEDS = [1, 1.25, 1.5, 1.75, 2];

/**
 * Persistent bottom audio player. Owns one hidden YouTube player (audio only) that survives page navigation.
 * It pauses itself on /video/* where the page has its own player, so two players never run at once.
 */
export function AudioDock() {
  const path = usePathname();
  const qc = useQueryClient();
  const { items, index, playing, open, hydrate, next, prev, jump, remove, clear, set } = useQueue();
  const host = useRef<HTMLDivElement>(null);
  const yt = useRef<YTPlayer | null>(null);
  const ready = useRef(false);
  const loaded = useRef<number | null>(null);
  const pos = useRef(0);
  const watched = useRef(0);
  const [speed, setSpeed] = useState(1);
  const [clockSec, setClockSec] = useState(0);
  const [dur, setDur] = useState(0);
  const cur = items[index];
  const onVideoPage = path.startsWith("/video/");

  useEffect(() => hydrate(), [hydrate]);

  const flush = (beacon = false) => {
    const id = loaded.current;
    if (id == null) return;
    const d = Math.floor(watched.current);
    watched.current -= d;
    savePositionNow(id, pos.current, beacon, d);
  };

  // Create the player once the first item exists.
  useEffect(() => {
    if (!cur || yt.current || !host.current) return;
    let dead = false;
    loadYouTube().then((YT) => {
      if (dead || !host.current) return;
      const el = document.createElement("div");
      host.current.replaceChildren(el);
      yt.current = new YT.Player(el, {
        videoId: cur.youtubeId,
        playerVars: { origin: window.location.origin, start: Math.floor(cur.positionSec), playsinline: 1, controls: 0 },
        events: {
          onReady: () => { ready.current = true; loaded.current = cur.id; pos.current = cur.positionSec; setDur(yt.current!.getDuration()); if (useQueue.getState().playing) yt.current!.playVideo(); },
          onStateChange: (e: { data: number }) => {
            if (e.data === YT.PlayerState.PLAYING) set({ playing: true });
            if (e.data === YT.PlayerState.PAUSED) { set({ playing: false }); flush(); }
            if (e.data === YT.PlayerState.ENDED) {
              const id = loaded.current;
              flush();
              if (id != null) {
                void fetch(`/api/videos/${id}/state`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: "done" }) }).then(() => {
                  void qc.invalidateQueries({ queryKey: ["listening"] });
                  void qc.invalidateQueries({ queryKey: ["today"] });
                });
              }
              next();
            }
          },
        },
      });
    });
    return () => { dead = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [!!cur]);

  // Switch track when the current item changes.
  useEffect(() => {
    if (!cur || !ready.current || !yt.current || loaded.current === cur.id) return;
    flush();
    loaded.current = cur.id;
    pos.current = cur.positionSec;
    yt.current.loadVideoById({ videoId: cur.youtubeId, startSeconds: cur.positionSec });
    yt.current.setPlaybackRate(speed);
    if (!playing) yt.current.pauseVideo();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cur?.id]);

  // Play/pause from store; always paused on video pages.
  useEffect(() => {
    const p = yt.current;
    if (!p || !ready.current) return;
    if (onVideoPage || !playing) { if (p.getPlayerState() === 1) p.pauseVideo(); }
    else if (p.getPlayerState() !== 1) p.playVideo();
  }, [playing, onVideoPage]);

  // Ticker: position, watched time, save every 5 s.
  useEffect(() => {
    const t = setInterval(() => {
      const p = yt.current;
      if (!p || !ready.current || typeof p.getCurrentTime !== "function") return;
      pos.current = p.getCurrentTime();
      setClockSec(pos.current);
      setDur(p.getDuration());
      if (p.getPlayerState() === 1) watched.current += 0.5;
    }, 500);
    const s = setInterval(() => { if (yt.current?.getPlayerState?.() === 1) flush(); }, 5000);
    const hide = () => flush(true);
    window.addEventListener("pagehide", hide);
    return () => { clearInterval(t); clearInterval(s); window.removeEventListener("pagehide", hide); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Lock-screen controls.
  useEffect(() => {
    if (!cur || !("mediaSession" in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({ title: cur.title, artist: "الجرد", artwork: [{ src: `https://i.ytimg.com/vi/${cur.youtubeId}/hqdefault.jpg`, sizes: "480x360" }] });
    navigator.mediaSession.setActionHandler("play", () => set({ playing: true }));
    navigator.mediaSession.setActionHandler("pause", () => set({ playing: false }));
    navigator.mediaSession.setActionHandler("nexttrack", next);
    navigator.mediaSession.setActionHandler("previoustrack", prev);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cur?.id]);

  const cycleSpeed = () => {
    const n = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length];
    setSpeed(n);
    yt.current?.setPlaybackRate(n);
  };

  return (
    <>
      {/* Offscreen but rendered: audio keeps playing, video is never shown. */}
      <div ref={host} aria-hidden className="pointer-events-none fixed -start-[9999px] top-0 size-[200px] opacity-0" />
      {cur && (
        <div className={cn("fixed inset-x-3 z-50 md:inset-x-auto md:end-6 md:w-[26rem]", "bottom-[5.25rem] md:bottom-6")}>
          {open && (
            <ul className="mb-2 max-h-64 overflow-auto rounded-[12px] border border-line bg-bg p-1.5 shadow-lift" aria-label="قائمة التشغيل">
              {items.map((it, i) => (
                <li key={it.id} className={cn("flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm", i === index && "bg-primary-500/12")}>
                  <button onClick={() => jump(i)} className="min-w-0 flex-1 truncate text-start">{it.title}</button>
                  <button onClick={() => remove(it.id)} aria-label="إزالة من القائمة" className="text-faint hover:text-red-600"><X className="size-4" /></button>
                </li>
              ))}
              <li><button onClick={clear} className="w-full px-2 py-1.5 text-start text-xs text-muted hover:text-red-600">إفراغ القائمة</button></li>
            </ul>
          )}
          <div className="rounded-[12px] border border-line bg-bg/95 p-3 shadow-lift backdrop-blur-xl">
            <p className="truncate text-sm font-medium" title={cur.title}>{cur.title}</p>
            {onVideoPage && <p className="text-xs text-faint">متوقف أثناء مشاهدة فيديو</p>}
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-black/8 dark:bg-white/10" role="progressbar" aria-label="تقدم المقطع" aria-valuenow={Math.round(dur ? (clockSec / dur) * 100 : 0)} aria-valuemin={0} aria-valuemax={100}>
              <div className="h-full bg-primary-500" style={{ width: `${dur ? (clockSec / dur) * 100 : 0}%` }} />
            </div>
            <div className="mt-2 flex items-center justify-between">
              <span className="num text-xs text-muted">{clock(clockSec)} / {clock(dur)}</span>
              <div className="flex items-center gap-1">
                <button onClick={prev} aria-label="السابق" className="grid size-9 place-items-center rounded-full hover:bg-black/5"><SkipForward className="size-4" /></button>
                <button onClick={() => set({ playing: !playing })} aria-label={playing ? "إيقاف مؤقت" : "تشغيل"} className="grid size-10 place-items-center rounded-full bg-primary-600 text-white">
                  {playing ? <Pause className="size-4 fill-current" /> : <Play className="size-4 fill-current" />}
                </button>
                <button onClick={next} aria-label="التالي" className="grid size-9 place-items-center rounded-full hover:bg-black/5"><SkipBack className="size-4" /></button>
                <button onClick={cycleSpeed} aria-label="سرعة التشغيل" className="num h-9 rounded-full px-2 text-xs text-muted hover:bg-black/5">{digits(speed)}×</button>
                <button onClick={() => set({ open: !open })} aria-expanded={open} aria-label="قائمة التشغيل" className="relative grid size-9 place-items-center rounded-full hover:bg-black/5">
                  <ListMusic className="size-4" />
                  <span className="num absolute -end-0.5 -top-0.5 grid size-4 place-items-center rounded-full bg-fg text-[9px] text-bg">{digits(items.length)}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
