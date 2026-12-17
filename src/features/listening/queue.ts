import { create } from "zustand";
import type { VideoRow } from "@/lib/types";

export interface QueueItem {
  id: number;
  youtubeId: string;
  title: string;
  durationMin: number | null;
  positionSec: number;
}

interface QueueState {
  items: QueueItem[];
  index: number; // current item, -1 = none
  playing: boolean;
  open: boolean;
  /** Bottom player closed with ×. Reopens by itself the next time something starts playing. */
  dismissed: boolean;
  /** Page element where the cassette renders inline (listening page); null elsewhere. */
  slot: HTMLElement | null;
  hydrate: () => void;
  enqueue: (v: VideoRow, playNow?: boolean) => void;
  remove: (id: number) => void;
  next: () => void;
  prev: () => void;
  jump: (i: number) => void;
  clear: () => void;
  set: (p: Partial<QueueState>) => void;
}

const KEY = "jard.queue.v1";
const toItem = (v: VideoRow): QueueItem => ({
  id: v.id,
  youtubeId: v.youtubeId,
  title: v.title,
  durationMin: v.durationMin,
  positionSec: v.positionSec,
});

export const useQueue = create<QueueState>((set, get) => {
  const persist = () => {
    try {
      localStorage.setItem(
        KEY,
        JSON.stringify({ items: get().items, index: get().index }),
      );
    } catch {}
  };
  return {
    items: [],
    index: -1,
    playing: false,
    open: false,
    dismissed: false,
    slot: null,
    hydrate: () => {
      try {
        const s = JSON.parse(localStorage.getItem(KEY) ?? "null");
        if (s && Array.isArray(s.items))
          set({
            items: s.items,
            index: Math.min(s.index ?? -1, s.items.length - 1),
          });
      } catch {}
    },
    enqueue: (v, playNow) => {
      const { items } = get();
      const at = items.findIndex((i) => i.id === v.id);
      if (at >= 0) {
        if (playNow) set({ index: at, playing: true });
      } else {
        set({
          items: [...items, toItem(v)],
          index: playNow ? items.length : get().index < 0 ? 0 : get().index,
          playing: playNow ? true : get().playing,
        });
      }
      persist();
    },
    remove: (id) => {
      const { items, index } = get();
      const at = items.findIndex((i) => i.id === id);
      if (at < 0) return;
      const nextItems = items.filter((i) => i.id !== id);
      let idx = index;
      if (at < index) idx--;
      else if (at === index) idx = Math.min(index, nextItems.length - 1);
      set({
        items: nextItems,
        index: idx,
        playing:
          at === index ? nextItems.length > 0 && get().playing : get().playing,
      });
      persist();
    },
    next: () => {
      const { items, index } = get();
      if (index < items.length - 1) set({ index: index + 1, playing: true });
      else set({ playing: false });
      persist();
    },
    prev: () => {
      if (get().index > 0) set({ index: get().index - 1, playing: true });
      persist();
    },
    jump: (i) => {
      set({ index: i, playing: true });
      persist();
    },
    clear: () => {
      set({ items: [], index: -1, playing: false });
      persist();
    },
    set: (p) => set(p),
  };
});

// Starting playback again (play, skip, "play now") brings a dismissed bottom player back.
useQueue.subscribe((s, prev) => {
  if (s.playing && !prev.playing && s.dismissed)
    useQueue.setState({ dismissed: false });
});
