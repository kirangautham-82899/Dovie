import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { GUIDE_SLUGS, type GuideSlug } from "@/features/seo/guides";

// The day each page's content last changed. Update it when you edit a page:
// crawlers use it to decide what to fetch again, and scripts/indexnow.mjs uses
// it to decide what to submit. Never use the current time here. It would mark
// every page as changed on every crawl, and search engines then ignore it.
const GUIDES_UPDATED = "2026-10-27";
const GUIDE_UPDATED: Partial<Record<GuideSlug, string>> = {
  "private-journal": "2026-11-26",
};

export default function sitemap(): MetadataRoute.Sitemap {
  const page = (
    path: string,
    lastModified: string,
    priority: number,
    changeFrequency: "weekly" | "monthly" | "yearly",
  ) => ({ url: `${SITE_URL}${path}`, lastModified, changeFrequency, priority });
  return [
    page("/", "2026-11-28", 1, "weekly"),
    ...GUIDE_SLUGS.map((slug) => page(`/${slug}`, GUIDE_UPDATED[slug] ?? GUIDES_UPDATED, 0.9, "monthly")),
    page("/signup", "2026-12-23", 0.8, "monthly"),
    page("/login", "2026-12-23", 0.5, "monthly"),
    page("/privacy", "2026-12-23", 0.3, "yearly"),
    page("/terms", "2026-12-23", 0.3, "yearly"),
    page("/data-requests", "2026-12-23", 0.2, "yearly"),
    page("/delete-account", "2026-12-23", 0.2, "yearly"),
  ];
}
