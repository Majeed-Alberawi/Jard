"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { NAV } from "./nav";
import { cn } from "@/lib/cn";

function isActive(path: string, href: string) {
  return href === "/" ? path === "/" : path.startsWith(href);
}

function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <button
      type="button"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      aria-label="تبديل الوضع الليلي"
      className={cn("grid size-10 place-items-center rounded-xl text-muted transition hover:bg-primary-500/10 hover:text-fg", className)}
    >
      <Sun className="hidden size-5 dark:block" aria-hidden />
      <Moon className="size-5 dark:hidden" aria-hidden />
    </button>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const mobileTabs = NAV.filter((n) => ["/", "/library", "/listening", "/series"].includes(n.href));

  return (
    <div className="min-h-dvh md:flex">
      {/* Sidebar (desktop). Sits at inline-start = right in RTL, via logical props only. */}
      <aside className="glass sticky top-0 hidden h-dvh w-64 shrink-0 flex-col gap-1 border-y-0 border-s-0 p-4 md:flex">
        <Link href="/" className="mb-6 flex items-center gap-3 px-2 pt-2">
          <span className="grid size-10 place-items-center rounded-2xl bg-primary-600 font-display text-lg font-semibold text-white shadow-soft">ج</span>
          <span className="font-display text-xl font-semibold">الجرد</span>
        </Link>
        <nav aria-label="التنقل الرئيسي" className="flex flex-1 flex-col gap-1">
          {NAV.map(({ href, label, icon: Icon, ready }) => {
            const active = isActive(path, href);
            const cls = cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] transition",
              active ? "bg-primary-500/12 font-medium text-primary-700 dark:text-primary-300" : "text-muted hover:bg-black/5 hover:text-fg dark:hover:bg-white/5",
              !ready && "pointer-events-none opacity-45",
            );
            return ready ? (
              <Link key={href} href={href} aria-current={active ? "page" : undefined} className={cls}>
                <Icon className="size-[18px]" aria-hidden />
                {label}
              </Link>
            ) : (
              <span key={href} aria-disabled="true" className={cls}>
                <Icon className="size-[18px]" aria-hidden />
                {label}
                <span className="ms-auto text-[11px]">قريباً</span>
              </span>
            );
          })}
        </nav>
        <div className="flex items-center justify-between px-1">
          <ThemeToggle />
        </div>
      </aside>

      <main className="min-w-0 flex-1 pb-28 md:pb-10">
        <div className="mx-auto w-full max-w-6xl px-4 py-6 md:px-10 md:py-10">{children}</div>
      </main>

      {/* Bottom tab bar (mobile) */}
      <nav
        aria-label="التنقل السفلي"
        className="glass-strong fixed inset-x-3 bottom-3 z-40 flex items-center justify-around rounded-[22px] p-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))] md:hidden"
      >
        {mobileTabs.map(({ href, label, icon: Icon, ready }) => {
          const active = isActive(path, href);
          const inner = (
            <>
              <Icon className="size-5" aria-hidden />
              <span className="text-[11px]">{label.length > 10 ? "السلاسل" : label}</span>
            </>
          );
          const cls = cn(
            "flex min-w-16 flex-col items-center gap-0.5 rounded-2xl px-3 py-1.5 transition",
            active ? "bg-primary-500/15 text-primary-700 dark:text-primary-300" : "text-muted",
            !ready && "opacity-40",
          );
          return ready ? (
            <Link key={href} href={href} aria-current={active ? "page" : undefined} className={cls}>
              {inner}
            </Link>
          ) : (
            <span key={href} aria-disabled="true" className={cls}>
              {inner}
            </span>
          );
        })}
        <ThemeToggle />
      </nav>
    </div>
  );
}
