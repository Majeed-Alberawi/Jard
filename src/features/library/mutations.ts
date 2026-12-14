"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Note, VideoDetail } from "@/lib/types";

const json = { "Content-Type": "application/json" };

async function send<T>(url: string, method: string, body?: unknown): Promise<T> {
  const r = await fetch(url, { method, headers: json, body: body === undefined ? undefined : JSON.stringify(body) });
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
}

export type StateBody = Partial<{
  status: VideoDetail["status"];
  importance: number | null;
  coreIdea: string | null;
  trackOverride: number | null;
  needsReview: boolean;
  nextReviewAt: string | null;
}>;

/** Optimistic patch of user state: UI updates immediately, rolls back on error, then refetches. */
export function useUpdateState(videoId: number) {
  const qc = useQueryClient();
  const key = ["video", videoId];
  return useMutation({
    mutationFn: (p: StateBody) => send<VideoDetail>(`/api/videos/${videoId}/state`, "PATCH", p),
    onMutate: async (p) => {
      await qc.cancelQueries({ queryKey: key });
      const prev = qc.getQueryData<VideoDetail>(key);
      if (prev) {
        const next: VideoDetail = { ...prev };
        if (p.status !== undefined) next.status = p.status;
        if (p.importance !== undefined) next.userImportance = p.importance;
        if (p.coreIdea !== undefined) next.coreIdea = p.coreIdea;
        if (p.needsReview !== undefined) {
          next.needsReview = p.needsReview;
          if (p.needsReview && p.status === undefined) next.status = "to_repeat";
        }
        if (p.nextReviewAt !== undefined) next.nextReviewAt = p.nextReviewAt;
        if (p.trackOverride != null) next.trackId = p.trackOverride;
        qc.setQueryData(key, next);
      }
      return { prev };
    },
    onError: (_e, _p, ctx) => ctx?.prev && qc.setQueryData(key, ctx.prev),
    onSettled: () => {
      void qc.invalidateQueries({ queryKey: key });
      void qc.invalidateQueries({ queryKey: ["videos"] });
      void qc.invalidateQueries({ queryKey: ["today"] });
      void qc.invalidateQueries({ queryKey: ["reviews"] });
    },
  });
}

export const useNotes = (videoId: number) =>
  useQuery({ queryKey: ["notes", videoId], queryFn: () => send<Note[]>(`/api/videos/${videoId}/notes`, "GET") });

export function useAddNote(videoId: number) {
  const qc = useQueryClient();
  const key = ["notes", videoId];
  return useMutation({
    mutationFn: (n: { body: string; timestampSec: number | null }) => send<Note>(`/api/videos/${videoId}/notes`, "POST", n),
    onMutate: async (n) => {
      await qc.cancelQueries({ queryKey: key });
      const prev = qc.getQueryData<Note[]>(key) ?? [];
      const temp: Note = { id: -Date.now(), videoId, body: n.body, timestampSec: n.timestampSec, createdAt: new Date().toISOString() };
      qc.setQueryData(key, [...prev, temp].sort((a, b) => (a.timestampSec ?? 1e9) - (b.timestampSec ?? 1e9)));
      return { prev };
    },
    onError: (_e, _n, ctx) => ctx && qc.setQueryData(key, ctx.prev),
    onSettled: () => qc.invalidateQueries({ queryKey: key }),
  });
}

export function useDeleteNote(videoId: number) {
  const qc = useQueryClient();
  const key = ["notes", videoId];
  return useMutation({
    mutationFn: (id: number) => send<{ ok: true }>(`/api/notes/${id}`, "DELETE"),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: key });
      const prev = qc.getQueryData<Note[]>(key) ?? [];
      qc.setQueryData(key, prev.filter((n) => n.id !== id));
      return { prev };
    },
    onError: (_e, _id, ctx) => ctx && qc.setQueryData(key, ctx.prev),
    onSettled: () => qc.invalidateQueries({ queryKey: key }),
  });
}

export function useUpdateNote(videoId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { id: number; body: string }) => send<{ ok: true }>(`/api/notes/${v.id}`, "PATCH", { body: v.body }),
    onSettled: () => qc.invalidateQueries({ queryKey: ["notes", videoId] }),
  });
}
