import type { Metadata } from "next";
import { ListeningView } from "@/features/listening/listening-view";

export const metadata: Metadata = { title: "قائمة الاستماع" };
export default function Page() {
  return <ListeningView />;
}
