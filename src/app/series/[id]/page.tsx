import { SeriesDetailView } from "@/features/series/series-views";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <SeriesDetailView id={Number((await params).id)} />;
}
