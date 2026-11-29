import type { getFirmBySlug, getAllFirms } from "@/lib/db/queries";

/** AEO (Answer Engine Optimisation) helpers: site URL, AI crawler list, JSON-LD + FAQ builders. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://propfirmmonitor.com").replace(/\/$/, "");
export const SITE_NAME = "PropFirmMonitor";

/** Search + retrieval + training crawlers for the major answer engines. */
export const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "anthropic-ai",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "Bingbot",
  "Amazonbot",
  "Meta-ExternalAgent",
  "CCBot",
  "cohere-ai",
  "DuckAssistBot",
];

export interface Faq {
  q: string;
  a: string;
}

type Firm = NonNullable<Awaited<ReturnType<typeof getFirmBySlug>>>;
type FirmLite = Awaited<ReturnType<typeof getAllFirms>>[number];

export function faqPageSchema(faqs: Faq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: SITE_URL,
    description:
      "Independent comparison of prop trading firms: evaluation rules, drawdown limits, profit splits, challenge pricing, verified discount codes and crowd-sourced payout reports.",
  };
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: SITE_NAME,
    inLanguage: "en",
    publisher: { "@id": `${SITE_URL}/#organization` },
  };
}

export function breadcrumbSchema(crumbs: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: `${SITE_URL}${c.path}`,
    })),
  };
}

export function itemListSchema(name: string, items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: items.length,
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      url: `${SITE_URL}${it.path}`,
    })),
  };
}

const yn = (v: boolean | null | undefined) => (v ? "Yes" : "No");

export function lowestPrice(challenges?: { challengePriceUsd: string }[] | null) {
  if (!challenges?.length) return null;
  return Math.min(...challenges.map((c) => parseFloat(c.challengePriceUsd)));
}

/** Answer-first Q&A built only from stored data. A question is omitted when its data is missing. */
export function firmFaqs(firm: Firm, activeCodeCount: number): Faq[] {
  const d = firm.details;
  const faqs: Faq[] = [];
  if (!d) return faqs;

  if (d.maxDrawdownPct) {
    faqs.push({
      q: `What is ${firm.name}'s maximum drawdown?`,
      a: `${firm.name} has a ${d.maxDrawdownPct}% maximum drawdown${d.dailyDrawdownPct ? ` and a ${d.dailyDrawdownPct}% daily drawdown limit` : ""}.`,
    });
  }
  if (d.payoutSplitPct) {
    faqs.push({
      q: `What is ${firm.name}'s profit split?`,
      a: `${firm.name} pays a ${d.payoutSplitPct}% profit split${d.payoutFrequency ? ` with ${d.payoutFrequency} payouts` : ""}.`,
    });
  }
  const price = lowestPrice(firm.challenges);
  if (price !== null) {
    const sizes = firm.challenges.map((c) => c.accountSize).sort((a, b) => a - b);
    faqs.push({
      q: `How much does a ${firm.name} challenge cost?`,
      a: `${firm.name} challenges start from $${price} (USD) and are offered in ${sizes.length} account size${sizes.length === 1 ? "" : "s"} from $${sizes[0].toLocaleString()} to $${sizes[sizes.length - 1].toLocaleString()}.`,
    });
  }
  if (d.evaluationModel) {
    faqs.push({
      q: `How does the ${firm.name} evaluation work?`,
      a: `${firm.name} uses a ${d.evaluationModel} evaluation model${d.profitTargetPct ? ` with a ${d.profitTargetPct}% profit target${d.profitTargetPhase2Pct ? ` in phase 1 and ${d.profitTargetPhase2Pct}% in phase 2` : ""}` : ""}. Minimum trading days: ${d.minTradingDays ?? "none"}. Maximum trading days: ${d.maxTradingDays ?? "unlimited"}.`,
    });
  }
  faqs.push({
    q: `What trading is allowed at ${firm.name}?`,
    a: `News trading: ${yn(d.newsTrading)}. Weekend holding: ${yn(d.weekendHolding)}. Expert advisors (EAs): ${yn(d.eaAllowed)}. Copy trading: ${yn(d.copyTradingAllowed)}. Scaling plan: ${yn(d.scalingPlan)}. Free retry: ${yn(d.hasFreeRetry)}.`,
  });
  faqs.push({
    q: `Does ${firm.name} have a discount code?`,
    a:
      activeCodeCount > 0
        ? `${SITE_NAME} currently lists ${activeCodeCount} verified, unexpired discount code${activeCodeCount === 1 ? "" : "s"} for ${firm.name}. See the discount codes section of this page for the codes and expiry dates.`
        : `${SITE_NAME} has no verified, unexpired discount codes for ${firm.name} at the moment.`,
  });
  return faqs;
}

/** Computed head-to-head answers for a comparison page. */
export function pairFaqs(a: FirmLite, b: FirmLite): Faq[] {
  const faqs: Faq[] = [];
  const sa = a.details?.payoutSplitPct;
  const sb = b.details?.payoutSplitPct;
  if (sa != null && sb != null) {
    faqs.push({
      q: `Which has the higher profit split, ${a.name} or ${b.name}?`,
      a:
        sa === sb
          ? `Both pay the same profit split: ${sa}%.`
          : `${sa > sb ? a.name : b.name} has the higher profit split (${Math.max(sa, sb)}% vs ${Math.min(sa, sb)}%).`,
    });
  }
  const pa = lowestPrice(a.challenges);
  const pb = lowestPrice(b.challenges);
  if (pa !== null && pb !== null) {
    faqs.push({
      q: `Which is cheaper to start, ${a.name} or ${b.name}?`,
      a:
        pa === pb
          ? `Both start from $${pa} (USD).`
          : `${pa < pb ? a.name : b.name} is cheaper to start, from $${Math.min(pa, pb)} vs $${Math.max(pa, pb)} (USD).`,
    });
  }
  const da = parseFloat(a.details?.maxDrawdownPct ?? "");
  const db = parseFloat(b.details?.maxDrawdownPct ?? "");
  if (!Number.isNaN(da) && !Number.isNaN(db)) {
    faqs.push({
      q: `Which has the more lenient max drawdown, ${a.name} or ${b.name}?`,
      a:
        da === db
          ? `Both allow a ${da}% maximum drawdown.`
          : `${da > db ? a.name : b.name} allows the larger maximum drawdown (${Math.max(da, db)}% vs ${Math.min(da, db)}%).`,
    });
  }
  return faqs;
}
