import type { MetadataRoute } from "next";
import { AI_CRAWLERS, SITE_URL } from "@/lib/aeo";

// /go/ = affiliate redirect route (not content). The rest is private or app state.
const DISALLOW = ["/api/", "/admin", "/dashboard", "/go/", "/login", "/register", "/quiz/results"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: DISALLOW },
      // Explicitly welcome answer-engine crawlers. A named group replaces the '*' group,
      // so the disallow list is repeated here.
      ...AI_CRAWLERS.map((userAgent) => ({ userAgent, allow: "/", disallow: DISALLOW })),
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
