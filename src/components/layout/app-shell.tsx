"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { NAV } from "./nav";
import { cn } from "@/lib/cn";
import { CommandPalette, OPEN_PALETTE_EVENT } from "@/components/command/command-palette";
import { Search } from "lucide-react";
import { AudioDock } from "@/features/listening/audio-dock";

const isActive = (path: string, href: string) => (href === "/" ? path === "/" : path.startsWith(href));
const TOP = NAV.filter((n) => ["/", "/today", "/review", "/library", "/series", "/listening", "/books", "/analytics", "/settings"].includes(n.href));
const BOTTOM = NAV.filter((n) => ["/today", "/library", "/series", "/listening", "/books"].includes(n.href));

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <button
      type="button"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      aria-label="تبديل الوضع الليلي"
      className="grid size-9 place-items-center rounded-full text-muted transition hover:bg-black/5 hover:text-fg dark:hover:bg-white/8"
    >
      <Sun className="hidden size-[18px] dark:block" aria-hidden />
      <Moon className="size-[18px] dark:hidden" aria-hidden />
    </button>
  );
}

function Logo() {
  return (
    <Link href="/" className="font-display text-2xl font-medium tracking-tight">
      الجرد
    </Link>
  );
}

const pill = "border border-white/40 bg-white/80 shadow-[0_1px_2px_rgb(0_0_0/0.04)] backdrop-blur-xl dark:border-white/10 dark:bg-white/8";

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  return (
    <div className="min-h-dvh">
      <a href="#main" className="sr-only z-[100] rounded-lg bg-fg px-4 py-2 text-bg focus:not-sr-only focus:fixed focus:start-3 focus:top-3">انتقل إلى المحتوى</a>
      {/* Top header: desktop only. Wordmark at start; floating glass pills at end (like the reference). */}
      <header className="sticky top-0 z-40 hidden md:block">
        <div className="mx-auto flex h-[4.5rem] max-w-6xl items-center justify-between px-8">
          <Logo />
          <div className="flex items-center gap-2">
            <nav aria-label="التنقل الرئيسي" className={cn("flex items-center gap-0.5 rounded-[12px] p-1", pill)}>
              {TOP.map(({ href, label, ready }) => {
                const active = isActive(path, href);
                const cls = cn(
                  "rounded-[9px] px-3.5 py-1.5 text-sm transition",
                  active ? "bg-white/80 font-medium text-fg shadow-sm dark:bg-white/15" : "text-muted hover:text-fg",
                  !ready && "pointer-events-none opacity-40",
                );
                return ready ? (
                  <Link key={href} href={href} aria-current={active ? "page" : undefined} className={cls}>{label}</Link>
                ) : (
                  <span key={href} aria-disabled="true" title="قريباً" className={cls}>{label}</span>
                );
              })}
            </nav>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event(OPEN_PALETTE_EVENT))}
              aria-label="بحث وأوامر (Ctrl+K)"
              className={cn("flex h-[2.625rem] items-center gap-2 rounded-[12px] px-3 text-sm text-muted transition hover:text-fg", pill)}
            >
              <Search className="size-4" aria-hidden />
              <kbd className="text-[11px]" dir="ltr">Ctrl K</kbd>
            </button>
            <div className={cn("rounded-[12px] p-1", pill)}><ThemeToggle /></div>
            <Link href="/today" className="rounded-[12px] bg-white px-4 py-2.5 text-sm font-medium text-fg shadow-[0_1px_3px_rgb(0_0_0/0.12)] transition hover:bg-white/80 dark:bg-fg dark:text-bg">ابدأ اليوم</Link>
          </div>
        </div>
      </header>

      {/* Mobile: slim top bar (logo + theme) and the header moves to the bottom. */}
      <div className="flex items-center justify-between px-4 pt-4 md:hidden">
        <Logo />
        <div className="flex items-center">
          <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_PALETTE_EVENT))} aria-label="بحث وأوامر" className="grid size-9 place-items-center rounded-full text-muted hover:bg-black/5">
            <Search className="size-[18px]" aria-hidden />
          </button>
          <ThemeToggle />
        </div>
      </div>

      <CommandPalette />
      <AudioDock />

      <main id="main" tabIndex={-1} className="mx-auto w-full max-w-6xl px-4 pb-32 pt-6 md:px-8 md:pb-16 md:pt-10">{children}</main>

      <nav aria-label="التنقل السفلي" className={cn("fixed inset-x-3 bottom-3 z-40 rounded-[16px] md:hidden", pill, "bg-white/75")}>
        <ul className="mx-auto flex max-w-md items-stretch justify-around px-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))] pt-1.5">
          {BOTTOM.map(({ href, short, icon: Icon }) => {
            const active = isActive(path, href);
            return (
              <li key={href} className="flex-1">
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn("flex flex-col items-center gap-1 rounded-xl py-1.5 text-[11px] transition", active ? "font-medium text-primary-700 dark:text-primary-300" : "text-muted")}
                >
                  <span className={cn("grid h-7 w-12 place-items-center rounded-full transition", active && "bg-primary-500/15")}>
                    <Icon className="size-5" aria-hidden />
                  </span>
                  {short}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
