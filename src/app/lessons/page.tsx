import type { Metadata } from "next";
import { Suspense } from "react";
import { LibraryView } from "@/features/library/library-view";

export const metadata: Metadata = { title: "الدروس" };

export default function Page() {
  return (
    <Suspense>
      <LibraryView lessonsOnly />
    </Suspense>
  );
}
