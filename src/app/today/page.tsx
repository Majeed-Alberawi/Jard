import type { Metadata } from "next";
import { TodayView } from "@/features/library/today-view";

export const metadata: Metadata = { title: "اليوم" };
export default function Page() {
  return <TodayView />;
}
