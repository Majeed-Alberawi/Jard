"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import { useQuery } from "@tanstack/react-query";
import { useTheme } from "next-themes";
import { Bookmark, Moon, Search, Video } from "lucide-react";
import { NAV } from "@/components/layout/nav";
import type { VideoRow } from "@/lib/types";
import type { SavedView } from "@/server/repo/views";

export const OPEN_PALETTE_EVENT = "jard:palette";

const norm = (s: string) => s.normalize("NFKD").replace(/[ً-ٰٟ]/g, "").toLowerCase();

/** Cmd/Ctrl+K: jump to a page, a saved view or a video (full-text search), or toggle the theme. */
export function CommandPalette() {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [debounced, setDebounced] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_PALETTE_EVENT, onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_PALETTE_EVENT, onOpen);
    };
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(q.trim()), 200);
    return () => clearTimeout(t);
  }, [q]);

  const views = useQuery({
    queryKey: ["views"],
    queryFn: async () => (await (await fetch("/api/views")).json()) as SavedView[],
    enabled: open,
  });
  const videos = useQuery({
    queryKey: ["palette-videos", debounced],
    queryFn: async () => (await (await fetch(`/api/videos?q=${encodeURIComponent(debounced)}`)).json()) as VideoRow[],
    enabled: open && debounced.length >= 2,
  });

  const needle = norm(q);
  const pages = useMemo(() => NAV.filter((n) => n.ready && (!needle || norm(n.label).includes(needle))), [needle]);
  const savedViews = (views.data ?? []).filter((v) => !needle || norm(v.name).includes(needle));

  const go = (href: string) => {
    setOpen(false);
    setQ("");
    router.push(href);
  };

  return (
    <Command.Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) setQ("");
      }}
      shouldFilter={false}
      label="لوحة الأوامر"
      overlayClassName="fixed inset-0 z-[60] bg-black/30 backdrop-blur-sm"
      contentClassName="fixed left-1/2 top-[14vh] z-[61] w-[min(36rem,calc(100vw-1.5rem))] -translate-x-1/2 overflow-hidden rounded-[12px] border border-line bg-bg shadow-lift"
    >
      <div className="flex items-center gap-2 border-b border-line px-4">
        <Search className="size-4 shrink-0 text-faint" aria-hidden />
        <Command.Input
          value={q}
          onValueChange={setQ}
          placeholder="ابحث عن صفحة أو فيديو أو عرض محفوظ…"
          className="h-12 w-full bg-transparent text-[15px] outline-none placeholder:text-faint"
        />
        <kbd className="hidden rounded border border-line px-1.5 text-[11px] text-faint sm:block" dir="ltr">Esc</kbd>
      </div>
      <Command.List className="max-h-[50vh] overflow-auto p-2">
        <Command.Empty className="px-3 py-8 text-center text-sm text-muted">لا نتائج</Command.Empty>

        {pages.length > 0 && (
          <Command.Group heading="الصفحات" className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:text-faint">
            {pages.map(({ href, label, icon: Icon }) => (
              <Item key={href} value={`page-${href}`} onSelect={() => go(href)}>
                <Icon className="size-4 text-muted" aria-hidden />
                {label}
              </Item>
            ))}
          </Command.Group>
        )}

        {savedViews.length > 0 && (
          <Command.Group heading="العروض المحفوظة" className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:text-faint">
            {savedViews.map((v) => (
              <Item key={v.id} value={`view-${v.id}`} onSelect={() => go(v.query ? `/library?${v.query}` : "/library")}>
                <Bookmark className="size-4 text-muted" aria-hidden />
                {v.name}
              </Item>
            ))}
          </Command.Group>
        )}

        {debounced.length >= 2 && (videos.data?.length ?? 0) > 0 && (
          <Command.Group heading="الفيديوهات" className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:text-faint">
            {videos.data!.slice(0, 8).map((v) => (
              <Item key={v.id} value={`video-${v.id}`} onSelect={() => go(`/video/${v.id}`)}>
                <Video className="size-4 shrink-0 text-muted" aria-hidden />
                <span className="truncate">{v.title}</span>
              </Item>
            ))}
          </Command.Group>
        )}

        {!needle && (
          <Command.Group heading="إجراءات" className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:text-faint">
            <Item
              value="action-theme"
              onSelect={() => {
                setTheme(resolvedTheme === "dark" ? "light" : "dark");
                setOpen(false);
              }}
            >
              <Moon className="size-4 text-muted" aria-hidden />
              تبديل الوضع الليلي
            </Item>
          </Command.Group>
        )}
      </Command.List>
    </Command.Dialog>
  );
}

function Item({ value, onSelect, children }: { value: string; onSelect: () => void; children: React.ReactNode }) {
  return (
    <Command.Item
      value={value}
      onSelect={onSelect}
      className="flex cursor-pointer items-center gap-3 rounded-[9px] px-3 py-2.5 text-sm aria-selected:bg-primary-500/12 aria-selected:text-fg"
    >
      {children}
    </Command.Item>
  );
}
