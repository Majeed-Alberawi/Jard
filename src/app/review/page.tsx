import type { Metadata } from "next";
import { ReviewView } from "@/features/review/review-view";

export const metadata: Metadata = { title: "المراجعة" };
export default function Page() {
  return <ReviewView />;
}
