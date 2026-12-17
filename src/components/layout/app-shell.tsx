"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { CircleUser, LayoutGrid, Moon, Sun, X } from "lucide-react";
import { InstallApp } from "@/components/install-app";
import { useTheme } from "next-themes";
import { NAV } from "./nav";
import { cn } from "@/lib/cn";
import {
  CommandPalette,
  OPEN_PALETTE_EVENT,
} from "@/components/command/command-palette";
import { Search } from "lucide-react";
import { AudioDock } from "@/features/listening/audio-dock";

const isActive = (path: string, href: string) =>
  href === "/" ? path === "/" : path.startsWith(href);
const TOP = NAV.filter((n) =>
  [
    "/",
    "/today",
    "/review",
    "/library",
    "/lessons",
    "/series",
    "/listening",
    "/books",
  ].includes(n.href),
);
// Secondary pages live in the account menu (desktop header).
const ACCOUNT = NAV.filter((n) => ["/analytics", "/settings"].includes(n.href));
const BOTTOM = NAV.filter((n) =>
  ["/today", "/library", "/series", "/listening", "/books"].includes(n.href),
);

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <button
      type="button"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      aria-label="تبديل الوضع الليلي"
      className="grid size-9 place-items-center rounded-[9px] text-muted transition hover:bg-black/5 hover:text-fg dark:hover:bg-white/8"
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

function AccountMenu({ path }: { path: string }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);
  const inMenu = ACCOUNT.some((a) => isActive(path, a.href));
  return (
    <div ref={box} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="حسابي"
        className={cn(
          "grid size-11 place-items-center rounded-[12px] text-muted transition hover:text-fg",
          pill,
          (open || inMenu) && "text-fg",
        )}
      >
        <CircleUser className="size-5" aria-hidden />
      </button>
      {open && (
        <ul
          role="menu"
          aria-label="حسابي"
          className="absolute end-0 top-[calc(100%+0.5rem)] z-50 grid min-w-44 gap-0.5 rounded-[12px] border border-line bg-bg p-1 shadow-lift"
        >
          {ACCOUNT.map(({ href, label, icon: Icon }) => {
            const active = isActive(path, href);
            return (
              <li key={href} role="none">
                <Link
                  href={href}
                  role="menuitem"
                  onClick={() => setOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex h-10 items-center gap-2.5 rounded-[9px] px-3 text-sm transition hover:bg-black/5 dark:hover:bg-white/8",
                    active &&
                      "bg-primary-500/12 font-medium text-primary-700 dark:text-primary-300",
                  )}
                >
                  <Icon className="size-4" aria-hidden />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function MoreSheet({ path }: { path: string }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button
          type="button"
          className="flex w-full flex-col items-center gap-1 rounded-[12px] py-1.5 text-[11px] text-muted transition"
        >
          <span className="grid h-7 w-12 place-items-center rounded-[9px]">
            <LayoutGrid className="size-5" aria-hidden />
          </span>
          المزيد
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm" />
        <Dialog.Content className="fixed inset-x-0 bottom-0 z-[61] rounded-t-[12px] border border-line bg-bg p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-lift outline-none">
          <div className="mb-3 flex items-center justify-between">
            <Dialog.Title className="text-base font-semibold">
              كل الصفحات
            </Dialog.Title>
            <Dialog.Close
              aria-label="إغلاق"
              className="grid size-9 place-items-center rounded-[9px] text-muted hover:bg-black/5"
            >
              <X className="size-5" />
            </Dialog.Close>
          </div>
          <Dialog.Description className="sr-only">
            قائمة بجميع صفحات الموقع وتثبيت التطبيق
          </Dialog.Description>
          <ul className="grid grid-cols-3 gap-2">
            {NAV.map(({ href, label, icon: Icon }) => {
              const active = isActive(path, href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={() => setOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex h-full flex-col items-center gap-2 rounded-[12px] border border-line px-2 py-3 text-center text-xs transition",
                      active
                        ? "border-primary-600 bg-primary-500/12 font-medium text-primary-700 dark:text-primary-300"
                        : "text-fg hover:bg-black/4",
                    )}
                  >
                    <Icon className="size-5" aria-hidden />
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="mt-4 border-t border-line pt-4">
            <InstallApp />
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

const pill =
  "border border-white/40 bg-white/80 shadow-[0_1px_2px_rgb(0_0_0/0.04)] backdrop-blur-xl dark:border-white/10 dark:bg-white/8";

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  return (
    <div className="min-h-dvh">
      <a
        href="#main"
        className="sr-only z-[100] rounded-[9px] bg-fg px-4 py-2 text-bg focus:not-sr-only focus:fixed focus:start-3 focus:top-3"
      >
        انتقل إلى المحتوى
      </a>
      {/* Top header: desktop only. Wordmark at start; floating glass pills at end (like the reference). */}
      <header className="sticky top-0 z-40 hidden md:block">
        <div className="mx-auto flex h-[4.5rem] max-w-6xl items-center justify-between px-8">
          <Logo />
          <div className="flex items-center gap-2">
            <nav
              aria-label="التنقل الرئيسي"
              className={cn(
                "flex items-center gap-0.5 rounded-[12px] p-1",
                pill,
              )}
            >
              {TOP.map(({ href, label, ready }) => {
                const active = isActive(path, href);
                const cls = cn(
                  "rounded-[9px] px-3.5 py-1.5 text-sm transition",
                  active
                    ? "bg-white/80 font-medium text-fg shadow-sm dark:bg-white/15"
                    : "text-muted hover:text-fg",
                  !ready && "pointer-events-none opacity-40",
                );
                return ready ? (
                  <Link
                    key={href}
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={cls}
                  >
                    {label}
                  </Link>
                ) : (
                  <span
                    key={href}
                    aria-disabled="true"
                    title="قريباً"
                    className={cls}
                  >
                    {label}
                  </span>
                );
              })}
            </nav>
            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(new Event(OPEN_PALETTE_EVENT))
              }
              aria-label="بحث وأوامر (Ctrl+K)"
              className={cn(
                "flex h-[2.625rem] items-center gap-2 rounded-[12px] px-3 text-sm text-muted transition hover:text-fg",
                pill,
              )}
            >
              <Search className="size-4" aria-hidden />
              <kbd className="text-[11px]" dir="ltr">
                Ctrl K
              </kbd>
            </button>
            <div className={cn("rounded-[12px] p-1", pill)}>
              <ThemeToggle />
            </div>
            <AccountMenu path={path} />
            <Link
              href="/today"
              className="rounded-[12px] bg-white px-4 py-2.5 text-sm font-medium text-fg shadow-[0_1px_3px_rgb(0_0_0/0.12)] transition hover:bg-white/80 dark:bg-fg dark:text-bg"
            >
              ابدأ اليوم
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile: slim top bar (logo + theme) and the header moves to the bottom. */}
      <div className="flex items-center justify-between px-4 pt-4 md:hidden">
        <Logo />
        <div className="flex items-center">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event(OPEN_PALETTE_EVENT))}
            aria-label="بحث وأوامر"
            className="grid size-9 place-items-center rounded-[12px] text-muted hover:bg-black/5"
          >
            <Search className="size-[18px]" aria-hidden />
          </button>
          <ThemeToggle />
        </div>
      </div>

      <CommandPalette />
      <AudioDock />

      <main
        id="main"
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl px-4 pb-32 pt-6 md:px-8 md:pb-16 md:pt-10"
      >
        {children}
      </main>

      <nav
        aria-label="التنقل السفلي"
        className={cn(
          "fixed inset-x-3 bottom-3 z-40 rounded-[12px] md:hidden",
          pill,
          "bg-white/75",
        )}
      >
        <ul className="mx-auto flex max-w-md items-stretch justify-around px-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))] pt-1.5">
          {BOTTOM.map(({ href, short, icon: Icon }) => {
            const active = isActive(path, href);
            return (
              <li key={href} className="flex-1">
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex flex-col items-center gap-1 rounded-[12px] py-1.5 text-[11px] transition",
                    active
                      ? "font-medium text-primary-700 dark:text-primary-300"
                      : "text-muted",
                  )}
                >
                  <span
                    className={cn(
                      "grid h-7 w-12 place-items-center rounded-[9px] transition",
                      active && "bg-primary-500/15",
                    )}
                  >
                    <Icon className="size-5" aria-hidden />
                  </span>
                  {short}
                </Link>
              </li>
            );
          })}
          <li className="flex-1">
            <MoreSheet path={path} />
          </li>
        </ul>
      </nav>
    </div>
  );
}
