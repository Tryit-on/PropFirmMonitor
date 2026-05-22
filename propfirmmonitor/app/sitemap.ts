import { MetadataRoute } from "next";
import { getAllFirms } from "@/lib/db/queries";

const BASE_URL = "https://propfirmmonitor.com";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let firms: Awaited<ReturnType<typeof getAllFirms>> = [];
  try {
    firms = await getAllFirms();
  } catch {
    firms = [];
  }

  const firmPages = firms.map((f) => ({
    url: `${BASE_URL}/firms/${f.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const discountPages = firms.map((f) => ({
    url: `${BASE_URL}/discounts/${f.slug}`,
    lastModified: new Date(),
    changeFrequency: "daily" as const,
    priority: 0.9,
  }));

  const payoutPages = firms.map((f) => ({
    url: `${BASE_URL}/payouts/${f.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  const comparePairs: MetadataRoute.Sitemap = [];
  for (let i = 0; i < firms.length; i++) {
    for (let j = i + 1; j < firms.length; j++) {
      comparePairs.push({
        url: `${BASE_URL}/compare/${firms[i].slug}-vs-${firms[j].slug}`,
        lastModified: new Date(),
        changeFrequency: "monthly" as const,
        priority: 0.6,
      });
    }
  }

  const categories = ["forex", "futures", "instant-funded", "beginners", "high-drawdown"];
  const bestOfPages = categories.map((cat) => ({
    url: `${BASE_URL}/best-prop-firms/${cat}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  return [
    { url: BASE_URL, lastModified: new Date(), changeFrequency: "daily", priority: 1 },
    { url: `${BASE_URL}/firms`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
    { url: `${BASE_URL}/discounts`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
    { url: `${BASE_URL}/compare`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE_URL}/quiz`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/payouts`, lastModified: new Date(), changeFrequency: "daily", priority: 0.8 },
    { url: `${BASE_URL}/best-prop-firms`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    ...firmPages,
    ...discountPages,
    ...payoutPages,
    ...bestOfPages,
    ...comparePairs,
  ];
}
