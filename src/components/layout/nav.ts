import { Repeat, Home, Library, Star, Headphones, BookOpen, BarChart3, Settings, CalendarCheck, GraduationCap } from "lucide-react";

export const NAV = [
  { href: "/", label: "الرئيسية", short: "الرئيسية", icon: Home, ready: true },
  { href: "/today", label: "اليوم", short: "اليوم", icon: CalendarCheck, ready: true },
  { href: "/review", label: "المراجعة", short: "المراجعة", icon: Repeat, ready: true },
  { href: "/library", label: "المكتبة", short: "المكتبة", icon: Library, ready: true },
  { href: "/lessons", label: "الدروس", short: "الدروس", icon: GraduationCap, ready: true },
  { href: "/series", label: "السلاسل المركزية", short: "السلاسل", icon: Star, ready: true },
  { href: "/listening", label: "الاستماع", short: "الاستماع", icon: Headphones, ready: true },
  { href: "/books", label: "الكتب", short: "الكتب", icon: BookOpen, ready: true },
  { href: "/analytics", label: "التحليلات", short: "التحليلات", icon: BarChart3, ready: true },
  { href: "/settings", label: "الإعدادات", short: "الإعدادات", icon: Settings, ready: true },
] as const;
