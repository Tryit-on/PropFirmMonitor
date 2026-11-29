import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button-link";
import { JsonLd, FaqSection } from "@/components/seo/json-ld";
import { faqPageSchema, type Faq } from "@/lib/aeo";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  TrendingUp,
  Shield,
  Bell,
  Tag,
  Star,
  ArrowRight,
  Search,
} from "lucide-react";

const FEATURES = [
  {
    icon: Search,
    title: "Compare 20+ Firms",
    description: "Filter by instruments, drawdown rules, account size, and payout split to find your match.",
  },
  {
    icon: Tag,
    title: "Live Discount Codes",
    description: "Save 10–30% on challenge fees with verified, regularly updated promo codes.",
  },
  {
    icon: Star,
    title: "Find My Firm Quiz",
    description: "Answer 5 questions and get a personalised ranked shortlist of the best firms for you.",
  },
  {
    icon: Bell,
    title: "Drawdown Alerts",
    description: "Track multiple funded accounts and get email alerts before you breach a limit.",
  },
  {
    icon: Shield,
    title: "Payout Reputation",
    description: "Crowd-sourced payout reports show you which firms actually pay, and how fast.",
  },
  {
    icon: TrendingUp,
    title: "Rule Intelligence",
    description: "Side-by-side rule comparisons across every firm: drawdown, targets, restrictions.",
  },
];

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const FAQS: Faq[] = [
  {
    q: "What is PropFirmMonitor?",
    a: "PropFirmMonitor is an independent comparison site for prop trading firms. It lists each firm's evaluation rules, drawdown limits, profit split, challenge pricing, verified discount codes and crowd-sourced payout reports so traders can compare firms side by side.",
  },
  {
    q: "How does PropFirmMonitor compare prop firms?",
    a: "Each firm is stored with the same set of fields: max and daily drawdown, profit targets, evaluation model, trading-day rules, profit split, payout frequency, instruments, leverage and challenge prices by account size. You can filter and compare firms on any of them, or take the Find My Firm quiz for a ranked shortlist.",
  },
  {
    q: "Are the discount codes verified?",
    a: "PropFirmMonitor only shows discount codes that are marked verified and have not expired.",
  },
  {
    q: "How are payout reputation scores calculated?",
    a: "Payout reputation is based on verified, crowd-sourced payout reports submitted by traders, including whether the payout was paid, delayed or denied and how many days it took.",
  },
  {
    q: "Does PropFirmMonitor earn money from firms?",
    a: "Some outbound links are affiliate links, so PropFirmMonitor may earn a commission if you buy a challenge through them. This is disclosed next to the links.",
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col">
      <JsonLd data={faqPageSchema(FAQS)} />
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-emerald-950/20 to-background py-20 md:py-32">
        <div className="container mx-auto max-w-7xl px-4 text-center">
          <Badge variant="secondary" className="mb-4">
            20+ Prop Firms Tracked
          </Badge>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
            Find the Best Prop Firm
            <br />
            <span className="text-emerald-500">for Your Trading Style</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
            Compare rules, find discount codes, monitor your funded accounts, and track payout reputations — all in one place.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <ButtonLink size="lg" href="/quiz">
              Find My Firm <ArrowRight className="ml-2 h-4 w-4" />
            </ButtonLink>
            <ButtonLink size="lg" variant="outline" href="/firms">Browse All Firms</ButtonLink>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 container mx-auto max-w-7xl px-4">
        <h2 className="text-3xl font-bold text-center mb-12">
          Everything a prop trader needs
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((f) => (
            <Card key={f.title} className="border-border/50">
              <CardContent className="pt-6">
                <f.icon className="h-8 w-8 text-emerald-500 mb-3" />
                <h3 className="font-semibold mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-emerald-950/10">
        <div className="container mx-auto max-w-7xl px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to find your firm?</h2>
          <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
            Answer 5 quick questions and get a personalised shortlist of prop firms matched to your trading style.
          </p>
          <ButtonLink size="lg" href="/quiz">
            Start the Quiz <ArrowRight className="ml-2 h-4 w-4" />
          </ButtonLink>
        </div>
      </section>
      <div className="container mx-auto max-w-3xl px-4 pb-16">
        <FaqSection faqs={FAQS} />
      </div>
    </div>
  );
}
