import type { MetadataRoute } from "next";
import { SITE_DESCRIPTION } from "@/lib/site";

// Makes Dovie installable: Android and desktop Chrome offer "Install app",
// and iOS uses it for "Add to Home Screen". The PNG icons are generated in
// src/app/icons; Chrome needs 192 and 512 px to treat the site as an app.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Dovie: daily planner, habits & money",
    short_name: "Dovie",
    description: SITE_DESCRIPTION,
    // Signed-out visitors land on the landing page; the proxy sends signed-in people on to /today.
    start_url: "/",
    scope: "/",
    display: "standalone",
    display_override: ["standalone", "minimal-ui"],
    orientation: "portrait",
    background_color: "#fcf9f6",
    theme_color: "#f4a9bd",
    lang: "en-IN",
    dir: "ltr",
    // The store apps open this same site, so the browser shouldn't push people to them.
    prefer_related_applications: false,
    categories: ["productivity", "lifestyle", "finance", "health"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
    ],
    shortcuts: [
      { name: "Today", url: "/today", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Start a workout", url: "/fitness", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Planner", url: "/planner", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Money", url: "/money", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Journal", url: "/journal", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
