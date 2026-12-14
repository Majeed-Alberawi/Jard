import type { Metadata } from "next";
import { SeriesList } from "@/features/series/series-views";

export const metadata: Metadata = { title: "السلاسل المركزية" };
export default function Page() {
  return <SeriesList />;
}
