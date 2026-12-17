"use client";

import { useQuery } from "@tanstack/react-query";
import { toQuery } from "@/lib/api";
import type { FilterOptions, VideoDetail, VideoFilters, VideoRow } from "@/lib/types";

async function get<T>(url: string): Promise<T> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
}

export const useVideos = (f: VideoFilters) =>
  useQuery({ queryKey: ["videos", f], queryFn: () => get<VideoRow[]>(`/api/videos?${toQuery(f)}`), placeholderData: (p) => p });

export const useFilterOptions = () =>
  useQuery({ queryKey: ["filters"], queryFn: () => get<FilterOptions>("/api/filters"), staleTime: 5 * 60_000 });

export const useVideo = (id: number) =>
  useQuery({ queryKey: ["video", id], queryFn: () => get<VideoDetail>(`/api/videos/${id}`), gcTime: 0 });

export const useLastOpened = () =>
  useQuery({ queryKey: ["home-last"], queryFn: () => get<{ last: VideoRow | null }>("/api/home") });
