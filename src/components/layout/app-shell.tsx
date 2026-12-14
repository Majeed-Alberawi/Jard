"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { NAV } from "./nav";
import { cn } from "@/lib/cn";

const isActive = (path: string, href: string) => (href === "/" ? path === "/" : path.startsWith(href));
const TOP = NAV.filter((n) => ["/", "/today", "/library", "/series", "/listening", "/books"].includes(n.href));
const BOTTOM = NAV.filter((n) => ["/", "/today", "/library", "/listening"].includes(n.href));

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
    <Link href="/" className="flex items-center gap-2 font-display text-lg font-semibold">
      <span className="grid size-8 place-items-center rounded-lg bg-primary-600 text-base text-white">ج</span>
      الجرد
    </Link>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  return (
    <div className="min-h-dvh">
      {/* Top header: desktop only. Logo at start, links centered, actions at end. */}
      <header className="sticky top-0 z-40 hidden border-b border-line bg-bg/85 backdrop-blur-md md:block">
        <div className="mx-auto grid h-16 max-w-6xl grid-cols-[1fr_auto_1fr] items-center px-8">
          <Logo />
          <nav aria-label="التنقل الرئيسي" className="flex items-center gap-1">
            {TOP.map(({ href, label, ready }) => {
              const active = isActive(path, href);
              const cls = cn(
                "rounded-full px-3.5 py-1.5 text-sm transition",
                active ? "bg-black/6 font-medium text-fg dark:bg-white/10" : "text-muted hover:text-fg",
                !ready && "pointer-events-none opacity-40",
              );
              return ready ? (
                <Link key={href} href={href} aria-current={active ? "page" : undefined} className={cls}>{label}</Link>
              ) : (
                <span key={href} aria-disabled="true" title="قريباً" className={cls}>{label}</span>
              );
            })}
          </nav>
          <div className="flex items-center justify-end gap-2">
            <ThemeToggle />
            <Link href="/today" className="rounded-full bg-fg px-4 py-2 text-sm font-medium text-bg transition hover:opacity-85">ابدأ اليوم</Link>
          </div>
        </div>
      </header>

      {/* Mobile: slim top bar (logo + theme) and the header moves to the bottom. */}
      <div className="flex items-center justify-between px-4 pt-4 md:hidden">
        <Logo />
        <ThemeToggle />
      </div>

      <main className="mx-auto w-full max-w-6xl px-4 pb-32 pt-6 md:px-8 md:pb-16 md:pt-10">{children}</main>

      <nav aria-label="التنقل السفلي" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg/90 backdrop-blur-xl md:hidden">
        <ul className="mx-auto flex max-w-md items-stretch justify-around px-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] pt-2">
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
