"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Download, Share, SquarePlus } from "lucide-react";
import { cn } from "@/lib/cn";

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

type Mode = "installed" | "prompt" | "ios" | "manual";

/** Install state: Chrome/Edge/Android fire beforeinstallprompt; iOS Safari has no prompt, only Share → Add to Home Screen. */
const subscribeMq = (cb: () => void) => {
  const mq = window.matchMedia("(display-mode: standalone)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const isStandalone = () =>
  window.matchMedia("(display-mode: standalone)").matches ||
  (navigator as unknown as { standalone?: boolean }).standalone === true;
const isIos = () =>
  /iphone|ipad|ipod/i.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const noop = () => () => {};

export function useInstall() {
  const [evt, setEvt] = useState<InstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const standalone =
    useSyncExternalStore(subscribeMq, isStandalone, () => false) || installed;
  const ios = useSyncExternalStore(noop, isIos, () => false);

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setEvt(e as InstallPromptEvent);
    };
    const onInstalled = () => {
      setEvt(null);
      setInstalled(true);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const mode: Mode = standalone
    ? "installed"
    : evt
      ? "prompt"
      : ios
        ? "ios"
        : "manual";
  const install = async () => {
    if (!evt) return;
    await evt.prompt();
    await evt.userChoice;
    setEvt(null);
  };
  return { mode, install };
}

export function InstallApp({ className }: { className?: string }) {
  const { mode, install } = useInstall();
  if (mode === "installed")
    return (
      <p className={cn("text-sm text-muted", className)}>
        التطبيق مثبّت على جهازك ✓
      </p>
    );
  return (
    <div className={cn("grid gap-2", className)}>
      {mode === "prompt" ? (
        <button
          onClick={install}
          className="flex h-11 items-center justify-center gap-2 rounded-[12px] bg-primary-600 px-5 text-sm font-medium text-white transition hover:bg-primary-700 active:scale-[0.98]"
        >
          <Download className="size-4" aria-hidden />
          تثبيت التطبيق على الهاتف
        </button>
      ) : mode === "ios" ? (
        <p className="flex flex-wrap items-center gap-1.5 text-sm leading-relaxed">
          للتثبيت: اضغط <Share className="inline size-4" aria-label="مشاركة" />{" "}
          ثم «إضافة إلى الشاشة الرئيسية»{" "}
          <SquarePlus className="inline size-4" aria-hidden />
        </p>
      ) : (
        <p className="text-sm leading-relaxed text-muted">
          للتثبيت: افتح قائمة المتصفح (⋮) واختر «تثبيت التطبيق» أو «إضافة إلى
          الشاشة الرئيسية».
        </p>
      )}
    </div>
  );
}
