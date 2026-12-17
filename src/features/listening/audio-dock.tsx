"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowDownToLine,
  ArrowUpToLine,
  ChevronDown,
  Video,
  ListMusic,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Disc3,
  X,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { clock, digits } from "@/lib/format";
import { loadYouTube, type YTPlayer } from "@/features/player/youtube";
import { savePositionNow } from "@/features/player/position";
import { useQueue } from "./queue";
import { CassettePlayer } from "./cassette-player";

import { SPEEDS as SPEED_LIST } from "@/features/player/store";

const SPEEDS: readonly number[] = SPEED_LIST;

/** Latest saved position from the server (the queue's copy may be stale: video page / other device). */
async function freshStart(id: number, fallback: number): Promise<number> {
  try {
    const r = await fetch(`/api/videos/${id}`, { cache: "no-store" });
    if (!r.ok) return fallback;
    const v = (await r.json()) as { positionSec?: number };
    return typeof v.positionSec === "number" ? v.positionSec : fallback;
  } catch {
    return fallback;
  }
}

/**
 * Persistent bottom audio player. Owns one hidden YouTube player (audio only) that survives page navigation.
 * It pauses itself on /video/* where the page has its own player, so two players never run at once.
 */
export function AudioDock() {
  const path = usePathname();
  const qc = useQueryClient();
  const {
    items,
    index,
    playing,
    open,
    dismissed,
    slot,
    hydrate,
    next,
    prev,
    jump,
    remove,
    clear,
    set,
  } = useQueue();
  const host = useRef<HTMLDivElement>(null);
  const yt = useRef<YTPlayer | null>(null);
  const ready = useRef(false);
  const loaded = useRef<number | null>(null);
  const pos = useRef(0);
  const watched = useRef(0);
  const [speed, setSpeed] = useState(1);
  const [clockSec, setClockSec] = useState(0);
  const [dur, setDur] = useState(0);
  const [cassette, setCassette] = useState(() => {
    try {
      return (
        typeof window === "undefined" ||
        localStorage.getItem("jard.cassette") !== "0"
      );
    } catch {
      return true;
    }
  });
  const cur = items[index];
  const onVideoPage = path.startsWith("/video/") || path === "/lessons"; // pages with their own video player

  useEffect(() => hydrate(), [hydrate]);
  const [docked, setDocked] = useState(() => {
    try {
      return (
        typeof window !== "undefined" &&
        localStorage.getItem("jard.cassette.docked") === "1"
      );
    } catch {
      return false;
    }
  });
  const dock = (v: boolean) => {
    setDocked(v);
    try {
      localStorage.setItem("jard.cassette.docked", v ? "1" : "0");
    } catch {}
  };
  const close = () => set({ playing: false, dismissed: true, open: false });
  const toggleCassette = () =>
    setCassette((v) => {
      try {
        localStorage.setItem("jard.cassette", v ? "0" : "1");
      } catch {}
      return !v;
    });

  const seekTo = (sec: number, commit: boolean) => {
    const p = yt.current;
    if (!p || !ready.current) return;
    p.seekTo(sec, commit);
    pos.current = sec;
    setClockSec(sec);
  };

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
    Promise.all([loadYouTube(), freshStart(cur.id, cur.positionSec)]).then(
      ([YT, start]) => {
        if (dead || !host.current) return;
        const el = document.createElement("div");
        host.current.replaceChildren(el);
        yt.current = new YT.Player(el, {
          videoId: cur.youtubeId,
          playerVars: {
            origin: window.location.origin,
            start: Math.floor(start),
            playsinline: 1,
            controls: 0,
          },
          events: {
            onReady: () => {
              ready.current = true;
              loaded.current = cur.id;
              pos.current = start;
              setClockSec(start);
              setDur(yt.current!.getDuration());
              if (useQueue.getState().playing) yt.current!.playVideo();
            },
            onStateChange: (e: { data: number }) => {
              if (e.data === YT.PlayerState.PLAYING) set({ playing: true });
              if (e.data === YT.PlayerState.PAUSED) {
                set({ playing: false });
                flush();
              }
              if (e.data === YT.PlayerState.ENDED) {
                const id = loaded.current;
                flush();
                if (id != null) {
                  void fetch(`/api/videos/${id}/state`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ status: "done" }),
                  }).then(() => {
                    void qc.invalidateQueries({ queryKey: ["listening"] });
                    void qc.invalidateQueries({ queryKey: ["today"] });
                  });
                }
                // Finished lesson leaves the cassette queue too; the next one (if any) takes its place.
                const q = useQueue.getState();
                const wasLast = q.index >= q.items.length - 1;
                if (id != null) q.remove(id);
                if (wasLast) set({ playing: false });
              }
            },
          },
        });
      },
    );
    return () => {
      dead = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [!!cur]);

  // Switch track when the current item changes.
  useEffect(() => {
    if (!cur || !ready.current || !yt.current || loaded.current === cur.id)
      return;
    flush();
    const target = cur;
    loaded.current = target.id;
    pos.current = target.positionSec;
    void freshStart(target.id, target.positionSec).then((start) => {
      if (loaded.current !== target.id || !yt.current) return; // user already skipped on
      pos.current = start;
      setClockSec(start);
      yt.current.loadVideoById({
        videoId: target.youtubeId,
        startSeconds: start,
      });
      yt.current.setPlaybackRate(speed);
      if (!useQueue.getState().playing) yt.current.pauseVideo();
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cur?.id]);

  // Back from a video page: that player may have moved this video's position, so re-sync from the server.
  const wasOnVideo = useRef(onVideoPage);
  useEffect(() => {
    const left = wasOnVideo.current && !onVideoPage;
    wasOnVideo.current = onVideoPage;
    const id = loaded.current;
    if (!left || id == null || !ready.current) return;
    void freshStart(id, pos.current).then((sec) => {
      if (
        loaded.current === id &&
        yt.current &&
        Math.abs(sec - pos.current) > 2
      ) {
        yt.current.seekTo(sec, true);
        pos.current = sec;
        setClockSec(sec);
      }
    });
  }, [onVideoPage]);

  // Play/pause from store; always paused on video pages.
  useEffect(() => {
    const p = yt.current;
    if (!p || !ready.current) return;
    if (onVideoPage || !playing) {
      if (p.getPlayerState() === 1) p.pauseVideo();
    } else if (p.getPlayerState() !== 1) p.playVideo();
  }, [playing, onVideoPage]);

  // Ticker: position, watched time, save every 5 s.
  useEffect(() => {
    const t = setInterval(() => {
      const p = yt.current;
      if (!p || !ready.current || typeof p.getCurrentTime !== "function")
        return;
      pos.current = p.getCurrentTime();
      setClockSec(pos.current);
      setDur(p.getDuration());
      if (p.getPlayerState() === 1) watched.current += 0.5;
    }, 500);
    const s = setInterval(() => {
      if (yt.current?.getPlayerState?.() === 1) flush();
    }, 5000);
    const hide = () => flush(true);
    const vis = () => {
      if (document.visibilityState === "hidden") flush(true);
    };
    window.addEventListener("pagehide", hide);
    document.addEventListener("visibilitychange", vis);
    return () => {
      clearInterval(t);
      clearInterval(s);
      window.removeEventListener("pagehide", hide);
      document.removeEventListener("visibilitychange", vis);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Lock-screen controls.
  useEffect(() => {
    if (!cur || !("mediaSession" in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: cur.title,
      artist: "الجرد",
      artwork: [
        {
          src: `https://i.ytimg.com/vi/${cur.youtubeId}/hqdefault.jpg`,
          sizes: "480x360",
        },
      ],
    });
    navigator.mediaSession.setActionHandler("play", () =>
      set({ playing: true }),
    );
    navigator.mediaSession.setActionHandler("pause", () =>
      set({ playing: false }),
    );
    navigator.mediaSession.setActionHandler("nexttrack", next);
    navigator.mediaSession.setActionHandler("previoustrack", prev);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cur?.id]);

  const chooseSpeed = (n: number) => {
    setSpeed(n);
    yt.current?.setPlaybackRate(n);
  };
  const cycleSpeed = () =>
    chooseSpeed(SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length]);
  const onListeningPage = path === "/listening";
  const inPage = !!cur && cassette && !docked && onListeningPage && !!slot;

  const queueList = (
    <ul
      className="mb-2 max-h-64 overflow-auto rounded-[12px] border border-line bg-bg p-1.5 shadow-lift"
      aria-label="قائمة التشغيل"
    >
      {items.map((it, i) => (
        <li
          key={it.id}
          className={cn(
            "flex items-center gap-2 rounded-[9px] px-2 py-1.5 text-sm",
            i === index && "bg-primary-500/12",
          )}
        >
          <button
            onClick={() => jump(i)}
            className="min-w-0 flex-1 truncate text-start"
          >
            {it.title}
          </button>
          <button
            onClick={() => remove(it.id)}
            aria-label="إزالة من القائمة"
            className="text-faint hover:text-red-600"
          >
            <X className="size-4" />
          </button>
        </li>
      ))}
      <li>
        <button
          onClick={clear}
          className="w-full px-2 py-1.5 text-start text-xs text-muted hover:text-red-600"
        >
          إفراغ القائمة
        </button>
      </li>
    </ul>
  );

  const cassetteEl = cur && (
    <CassettePlayer
      title={cur.title}
      counter={digits(`${index + 1} / ${items.length}`)}
      currentTime={clockSec}
      duration={dur}
      playing={playing && !onVideoPage}
      speeds={SPEEDS}
      speed={speed}
      speedLabel={`${digits(speed)}×`}
      formatSpeed={(n) => `${digits(n)}×`}
      onSelectSpeed={chooseSpeed}
      onToggle={() => set({ playing: !playing })}
      onPrev={index > 0 ? prev : undefined}
      onNext={index < items.length - 1 ? next : undefined}
      onSeek={seekTo}
    />
  );

  return (
    <>
      {inPage &&
        slot &&
        createPortal(
          <div className="rounded-[12px] border border-line bg-stage p-1.5 shadow-lift md:mx-auto md:max-w-xl">
            {cassetteEl}
            <div className="mt-2 flex items-center justify-between">
              <Link
                href={cur ? `/video/${cur.id}` : "#"}
                className="flex h-9 items-center gap-1.5 rounded-[12px] px-3 text-xs text-muted hover:bg-black/5 dark:hover:bg-white/8"
              >
                <Video className="size-4" aria-hidden />
                فتح كفيديو
              </Link>
              <button
                onClick={() => dock(true)}
                className="flex h-9 items-center gap-1.5 rounded-[12px] px-3 text-xs text-muted hover:bg-black/5 dark:hover:bg-white/8"
              >
                <ArrowDownToLine className="size-4" aria-hidden />
                إنزال إلى الأسفل
              </button>
              <button
                onClick={() => set({ open: !open })}
                aria-expanded={open}
                aria-label="قائمة التشغيل"
                className="relative grid size-9 place-items-center rounded-[12px] hover:bg-black/5 dark:hover:bg-white/8"
              >
                <ListMusic className="size-4" />
                <span className="num absolute -end-0.5 -top-0.5 grid size-4 place-items-center rounded-full bg-fg text-[9px] text-bg">
                  {digits(items.length)}
                </span>
              </button>
            </div>
            {open && <div className="mt-2">{queueList}</div>}
          </div>,
          slot,
        )}
      {/* Offscreen but rendered: audio keeps playing, video is never shown. */}
      <div
        ref={host}
        aria-hidden
        className="pointer-events-none fixed -start-[9999px] top-0 size-[200px] opacity-0"
      />
      {cur && !inPage && !dismissed && (
        <div
          className={cn(
            "fixed inset-x-3 z-50 md:inset-x-auto md:end-6 md:w-[26rem]",
            "bottom-[5.25rem] md:bottom-6",
          )}
        >
          {open && queueList}
          {cassette ? (
            <div className="relative rounded-[12px] border border-line bg-bg/95 p-1.5 shadow-lift backdrop-blur-xl">
              <button
                onClick={close}
                aria-label="إغلاق المشغّل"
                title="إغلاق"
                className="absolute -start-2 -top-3 z-20 grid size-7 place-items-center rounded-[9px] border border-line bg-bg text-muted shadow-lift transition hover:text-fg active:scale-95"
              >
                <X className="size-4" aria-hidden />
              </button>
              {cassetteEl}
              {onVideoPage && (
                <p className="mt-2 text-center text-xs text-faint">
                  متوقف أثناء مشاهدة فيديو
                </p>
              )}
              <div className="mt-2 flex items-center justify-between">
                {onListeningPage && (
                  <button
                    onClick={() => dock(false)}
                    className="flex h-9 items-center gap-1.5 rounded-[12px] px-3 text-xs text-muted hover:bg-black/5 dark:hover:bg-white/8"
                  >
                    <ArrowUpToLine className="size-4" aria-hidden />
                    رفع إلى الأعلى
                  </button>
                )}
                <Link
                  href={cur ? `/video/${cur.id}` : "#"}
                  className="flex h-9 items-center gap-1.5 rounded-[12px] px-3 text-xs text-muted hover:bg-black/5 dark:hover:bg-white/8"
                >
                  <Video className="size-4" aria-hidden />
                  فتح كفيديو
                </Link>
                <button
                  onClick={toggleCassette}
                  aria-label="تصغير المشغّل"
                  className="flex h-9 items-center gap-1 rounded-[12px] px-3 text-xs text-muted hover:bg-black/5 dark:hover:bg-white/8"
                >
                  <ChevronDown className="size-4" aria-hidden />
                  تصغير
                </button>
                <button
                  onClick={() => set({ open: !open })}
                  aria-expanded={open}
                  aria-label="قائمة التشغيل"
                  className="relative grid size-9 place-items-center rounded-[12px] hover:bg-black/5 dark:hover:bg-white/8"
                >
                  <ListMusic className="size-4" />
                  <span className="num absolute -end-0.5 -top-0.5 grid size-4 place-items-center rounded-full bg-fg text-[9px] text-bg">
                    {digits(items.length)}
                  </span>
                </button>
              </div>
            </div>
          ) : (
            <div className="relative rounded-[12px] border border-line bg-bg/95 p-3 shadow-lift backdrop-blur-xl">
              <button
                onClick={close}
                aria-label="إغلاق المشغّل"
                title="إغلاق"
                className="absolute -start-2 -top-3 z-20 grid size-7 place-items-center rounded-[9px] border border-line bg-bg text-muted shadow-lift transition hover:text-fg active:scale-95"
              >
                <X className="size-4" aria-hidden />
              </button>
              <div className="flex items-start justify-between gap-2">
                <p
                  className="min-w-0 flex-1 truncate text-sm font-medium"
                  title={cur.title}
                >
                  {cur.title}
                </p>
              </div>
              {onVideoPage && (
                <p className="text-xs text-faint">متوقف أثناء مشاهدة فيديو</p>
              )}
              <div
                className="mt-2 h-1 overflow-hidden rounded-full bg-black/8 dark:bg-white/10"
                role="progressbar"
                aria-label="تقدم المقطع"
                aria-valuenow={Math.round(dur ? (clockSec / dur) * 100 : 0)}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className="h-full bg-primary-500"
                  style={{ width: `${dur ? (clockSec / dur) * 100 : 0}%` }}
                />
              </div>
              <div className="mt-2 flex items-center justify-between">
                <span className="num text-xs text-muted">
                  {clock(clockSec)} / {clock(dur)}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={prev}
                    aria-label="السابق"
                    className="grid size-9 place-items-center rounded-[12px] hover:bg-black/5"
                  >
                    <SkipForward className="size-4" />
                  </button>
                  <button
                    onClick={() => set({ playing: !playing })}
                    aria-label={playing ? "إيقاف مؤقت" : "تشغيل"}
                    className="grid size-10 place-items-center rounded-[12px] bg-primary-600 text-white"
                  >
                    {playing ? (
                      <Pause className="size-4 fill-current" />
                    ) : (
                      <Play className="size-4 fill-current" />
                    )}
                  </button>
                  <button
                    onClick={next}
                    aria-label="التالي"
                    className="grid size-9 place-items-center rounded-[12px] hover:bg-black/5"
                  >
                    <SkipBack className="size-4" />
                  </button>
                  <button
                    onClick={cycleSpeed}
                    aria-label="سرعة التشغيل"
                    className="num h-9 rounded-[12px] px-2 text-xs text-muted hover:bg-black/5"
                  >
                    {digits(speed)}×
                  </button>
                  <button
                    onClick={toggleCassette}
                    aria-label="عرض الكاسيت"
                    className="grid size-9 place-items-center rounded-[12px] hover:bg-black/5"
                  >
                    <Disc3 className="size-4" />
                  </button>
                  <button
                    onClick={() => set({ open: !open })}
                    aria-expanded={open}
                    aria-label="قائمة التشغيل"
                    className="relative grid size-9 place-items-center rounded-[12px] hover:bg-black/5"
                  >
                    <ListMusic className="size-4" />
                    <span className="num absolute -end-0.5 -top-0.5 grid size-4 place-items-center rounded-full bg-fg text-[9px] text-bg">
                      {digits(items.length)}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
