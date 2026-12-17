import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "@/lib/cn";

const button = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[12px] font-medium transition active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-primary-600 text-white shadow-soft hover:bg-primary-700",
        soft: "bg-primary-500/12 text-primary-700 hover:bg-primary-500/20 dark:text-primary-300",
        ghost: "text-muted hover:bg-black/5 hover:text-fg dark:hover:bg-white/8",
        glass: "glass text-fg hover:bg-glass-strong",
      },
      size: { sm: "h-9 px-3 text-sm", md: "h-11 px-4 text-[15px]", icon: "size-10" },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof button> {
  asChild?: boolean;
}

export function Button({ className, variant, size, asChild, ...p }: ButtonProps) {
  const C = asChild ? Slot : "button";
  return <C className={cn(button({ variant, size }), className)} {...p} />;
}
