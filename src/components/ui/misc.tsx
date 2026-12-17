import { cn } from "@/lib/cn";
import { AlertCircle, Inbox } from "lucide-react";

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn("animate-pulse rounded-[12px] bg-black/6 dark:bg-white/8", className)} />;
}

export function Badge({ className, tone = "neutral", ...p }: React.HTMLAttributes<HTMLSpanElement> & { tone?: "neutral" | "primary" | "amber" | "green" }) {
  const tones = {
    neutral: "bg-black/6 text-muted dark:bg-white/8",
    primary: "bg-primary-500/12 text-primary-700 dark:text-primary-300",
    amber: "bg-amber-500/15 text-amber-800 dark:text-amber-300",
    green: "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300",
  };
  return <span className={cn("inline-flex items-center gap-1 rounded-[12px] px-2.5 py-0.5 text-xs font-medium", tones[tone], className)} {...p} />;
}

export function EmptyState({ title, hint, action }: { title: string; hint?: string; action?: React.ReactNode }) {
  return (
    <div className="glass grid place-items-center gap-3 rounded-[12px] px-6 py-16 text-center">
      <Inbox className="size-9 text-faint" aria-hidden />
      <p className="font-display text-lg">{title}</p>
      {hint && <p className="max-w-sm text-sm text-muted">{hint}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ onRetry, message = "تعذّر تحميل البيانات." }: { onRetry?: () => void; message?: string }) {
  return (
    <div role="alert" className="glass grid place-items-center gap-3 rounded-[12px] px-6 py-14 text-center">
      <AlertCircle className="size-9 text-red-600" aria-hidden />
      <p>{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="rounded-[12px] bg-primary-600 px-4 py-2 text-sm font-medium text-white">
          إعادة المحاولة
        </button>
      )}
    </div>
  );
}
