import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "الجرد",
    short_name: "الجرد",
    description: "جرد قنوات يوتيوب: مشاهدة واستماع وملاحظات ومراجعة.",
    lang: "ar",
    dir: "rtl",
    id: "/",
    start_url: "/today",
    orientation: "portrait-primary",
    categories: ["education", "productivity"],
    shortcuts: [
      {
        name: "الاستماع",
        url: "/listening",
        icons: [{ src: "/icon-192.png", sizes: "192x192" }],
      },
      {
        name: "المراجعة",
        url: "/review",
        icons: [{ src: "/icon-192.png", sizes: "192x192" }],
      },
      {
        name: "المكتبة",
        url: "/library",
        icons: [{ src: "/icon-192.png", sizes: "192x192" }],
      },
    ],
    scope: "/",
    display: "standalone",
    background_color: "#f5f5f3",
    theme_color: "#0f8fcf",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
