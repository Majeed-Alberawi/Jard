import { create } from "zustand";

export const SPEEDS = [0.75, 1, 1.25, 1.5, 1.75, 2] as const;

interface PlayerState {
  videoId: number | null;
  playing: boolean;
  positionSec: number;
  durationSec: number;
  speed: number;
  listenOnly: boolean;
  /** True once the current video reached its end (drives the quick finish prompt). */
  ended: boolean;
  /** Registered by the mounted player; lets notes/timestamps seek later. */
  seekFn: ((sec: number) => void) | null;
  set: (p: Partial<PlayerState>) => void;
  seek: (sec: number) => void;
}

export const usePlayer = create<PlayerState>((set, get) => ({
  videoId: null,
  playing: false,
  positionSec: 0,
  durationSec: 0,
  speed: 1,
  listenOnly: false,
  ended: false,
  seekFn: null,
  set: (p) => set(p),
  seek: (sec) => get().seekFn?.(sec),
}));
