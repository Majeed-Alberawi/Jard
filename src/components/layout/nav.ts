import { Home, Library, Star, Headphones, BookOpen, BarChart3, Settings, CalendarCheck } from "lucide-react";

export const NAV = [
  { href: "/", label: "الرئيسية", short: "الرئيسية", icon: Home, ready: true },
  { href: "/today", label: "اليوم", short: "اليوم", icon: CalendarCheck, ready: true },
  { href: "/library", label: "المكتبة", short: "المكتبة", icon: Library, ready: true },
  { href: "/series", label: "السلاسل المركزية", short: "السلاسل", icon: Star, ready: false },
  { href: "/listening", label: "الاستماع", short: "الاستماع", icon: Headphones, ready: false },
  { href: "/books", label: "الكتب", short: "الكتب", icon: BookOpen, ready: false },
  { href: "/analytics", label: "التحليلات", short: "التحليلات", icon: BarChart3, ready: false },
  { href: "/settings", label: "الإعدادات", short: "الإعدادات", icon: Settings, ready: false },
] as const;
