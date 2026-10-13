import type { MetadataRoute } from "next";

/** Installable PWA (OFF-04): opens full-screen on the Today tab like a native app. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/today",
    name: "PLUS-MCQ",
    short_name: "PLUS-MCQ",
    description: "Board-style MCQ practice for class 5 to 12, in Bangla or English.",
    start_url: "/today?source=pwa",
    scope: "/",
    display: "standalone",
    display_override: ["standalone", "minimal-ui"],
    orientation: "portrait",
    background_color: "#f4f7f3",
    theme_color: "#f4f7f3",
    lang: "bn",
    dir: "ltr",
    categories: ["education"],
    // OFF-05: the Play Store app is this same site in a Trusted Web Activity.
    prefer_related_applications: false,
    related_applications: [{ platform: "play", url: "https://play.google.com/store/apps/details?id=io.plusmcq.app", id: "io.plusmcq.app" }],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "দ্রুত অনুশীলন", short_name: "Practice", url: "/practice/quick", icons: [{ src: "/icons/shortcut-96.png", sizes: "96x96" }] },
      { name: "আজকের রিভিশন", short_name: "Review", url: "/review/today", icons: [{ src: "/icons/shortcut-96.png", sizes: "96x96" }] },
      { name: "লাইভ পরীক্ষা", short_name: "Live", url: "/live", icons: [{ src: "/icons/shortcut-96.png", sizes: "96x96" }] },
    ],
  };
}
