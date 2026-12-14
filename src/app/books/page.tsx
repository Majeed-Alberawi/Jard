import type { Metadata } from "next";
import { BooksView } from "@/features/books/books-view";

export const metadata: Metadata = { title: "الكتب" };
export default function Page() {
  return <BooksView />;
}
