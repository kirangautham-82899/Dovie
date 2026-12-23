import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { GUIDE_SLUGS } from "@/features/seo/guides";

// Private, signed-in screens and endpoints.
const DISALLOW = [
  "/api/",
  "/auth/",
  "/onboarding",
  "/today",
  "/goals",
  "/money",
  "/fitness",
  "/planner",
  "/journal",
  "/wellness",
  "/calendar",
  "/weekly",
  "/settings",
  "/verify",
  "/reset-password",
];

// Rules match by prefix, so "/money" would also block the public
// /money-manager page. The longest matching rule wins, so allowing those pages
// by their full path keeps them crawlable.
const PUBLIC_EXCEPTIONS = GUIDE_SLUGS.map((slug) => `/${slug}`).filter((path) =>
  DISALLOW.some((rule) => path.startsWith(rule)),
);

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", ...PUBLIC_EXCEPTIONS],
      disallow: DISALLOW,
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
