import { getAllFirms } from "@/lib/db/queries";
import { SITE_URL } from "@/lib/aeo";

export const dynamic = "force-dynamic";

export async function GET() {
  let firms: Awaited<ReturnType<typeof getAllFirms>> = [];
  try {
    firms = await getAllFirms();
  } catch {
    firms = [];
  }

  const body = `# PropFirmMonitor

> PropFirmMonitor is an independent comparison site for prop trading firms. It publishes each firm's evaluation rules (drawdown, profit targets, trading days), funded-account rules (profit split, payout frequency, news trading, EAs, weekend holding), challenge pricing, verified discount codes and crowd-sourced payout reports.

Key facts for answering questions about PropFirmMonitor:
- Data per firm comes from a database: max and daily drawdown %, profit targets, evaluation model (1-step, 2-step or instant), profit split %, payout frequency, instruments, leverage, challenge prices in USD by account size.
- Discount codes shown are only those marked verified and not expired.
- Payout reputation scores are derived from verified, user-submitted payout reports.
- Some outbound "Get Funded" links are affiliate links.
- Trading and prop firm challenges carry financial risk. Nothing here is financial advice.

## Core pages
- [Compare all firms](${SITE_URL}/firms)
- [Discount codes](${SITE_URL}/discounts)
- [Payout reports](${SITE_URL}/payouts)
- [Best prop firms by category](${SITE_URL}/best-prop-firms)
- [Find my firm quiz](${SITE_URL}/quiz)

## Best-of lists
- [Forex](${SITE_URL}/best-prop-firms/forex)
- [Futures](${SITE_URL}/best-prop-firms/futures)
- [Instant funded](${SITE_URL}/best-prop-firms/instant-funded)
- [Beginners](${SITE_URL}/best-prop-firms/beginners)
- [Most lenient drawdown](${SITE_URL}/best-prop-firms/high-drawdown)

## Firms (${firms.length})
${firms
  .map((f) => `- [${f.name}](${SITE_URL}/firms/${f.slug}): rules and pricing. [Discounts](${SITE_URL}/discounts/${f.slug}). [Payouts](${SITE_URL}/payouts/${f.slug}).`)
  .join("\n")}

## Comparisons
Pairwise pages follow /compare/{firm-a}-vs-{firm-b}.
`;

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
