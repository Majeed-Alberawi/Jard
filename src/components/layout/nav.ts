import { Home, Library, Star, Headphones, BookOpen, BarChart3, Settings } from "lucide-react";

export const NAV = [
  { href: "/", label: "اليوم", icon: Home, ready: true },
  { href: "/library", label: "المكتبة", icon: Library, ready: true },
  { href: "/series", label: "السلاسل المركزية", icon: Star, ready: false },
  { href: "/listening", label: "قائمة الاستماع", icon: Headphones, ready: false },
  { href: "/books", label: "الكتب", icon: BookOpen, ready: false },
  { href: "/analytics", label: "التحليلات", icon: BarChart3, ready: false },
  { href: "/settings", label: "الإعدادات", icon: Settings, ready: false },
] as const;
