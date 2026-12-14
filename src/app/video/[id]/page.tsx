import type { Metadata } from "next";
import { VideoPage } from "@/features/library/video-page";

export const metadata: Metadata = { title: "فيديو" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <VideoPage id={Number((await params).id)} />;
}
