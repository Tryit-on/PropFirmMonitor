import { Suspense } from "react";
import { getAllFirms } from "@/lib/db/queries";
import { scoreAndRankFirms, type QuizAnswers } from "@/lib/quiz-engine";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button-link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ExternalLink, Star, ArrowRight } from "lucide-react";
import { EmailCaptureForm } from "@/components/email-capture-form";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Your Prop Firm Matches",
  description: "Your personalised prop firm recommendations based on your trading style.",
};

function lowestPrice(challenges?: { challengePriceUsd: string }[]) {
  if (!challenges?.length) return null;
  return Math.min(...challenges.map((c) => parseFloat(c.challengePriceUsd)));
}

export default async function QuizResultsPage({
  searchParams,
}: {
  searchParams: Promise<{
    instruments?: string;
    accountSize?: string;
    riskTolerance?: string;
    evalModel?: string;
    priority?: string;
  }>;
}) {
  const params = await searchParams;

  const answers: QuizAnswers = {
    instruments: params.instruments ? params.instruments.split(",").filter(Boolean) : [],
    accountSize: params.accountSize ?? "mid",
    riskTolerance: params.riskTolerance ?? "moderate",
    evalModel: params.evalModel ?? "2-step",
    priority: params.priority ?? "cost",
  };

  const allFirms = await getAllFirms();
  const results = scoreAndRankFirms(allFirms, answers);

  const compareQuery = results.map((r) => `firms=${r.firm.slug}`).join("&");

  return (
    <div className="container mx-auto max-w-3xl px-4 py-12">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold mb-3">Your Top Matches</h1>
        <p className="text-muted-foreground">
          Based on your answers, here are the best prop firms for your trading style.
        </p>
      </div>

      {results.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-muted-foreground mb-4">
            No firms matched all your criteria. Try adjusting your preferences.
          </p>
          <ButtonLink href="/quiz">Retake Quiz</ButtonLink>
        </div>
      ) : (
        <div className="space-y-4 mb-10">
          {results.map((result, i) => {
            const price = lowestPrice(result.firm.challenges);
            const d = result.firm.details;
            return (
              <Card
                key={result.firm.id}
                className={
                  i === 0
                    ? "border-emerald-500/50 bg-emerald-500/5"
                    : "border-border/50"
                }
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        {i === 0 && (
                          <Badge className="bg-emerald-500 text-white text-xs">
                            <Star className="h-3 w-3 mr-1" /> Best Match
                          </Badge>
                        )}
                        {i === 1 && <Badge variant="secondary" className="text-xs">2nd Match</Badge>}
                        {i === 2 && <Badge variant="outline" className="text-xs">3rd Match</Badge>}
                      </div>
                      <CardTitle className="text-xl">{result.firm.name}</CardTitle>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-emerald-500">
                        {result.score}
                      </div>
                      <div className="text-xs text-muted-foreground">match score</div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-3 mb-4 text-sm">
                    <div>
                      <p className="text-xs text-muted-foreground">From</p>
                      <p className="font-semibold">{price ? `$${price}` : "—"}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Max Drawdown</p>
                      <p className="font-semibold">{d?.maxDrawdownPct ? `${d.maxDrawdownPct}%` : "—"}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Profit Split</p>
                      <p className="font-semibold">{d?.payoutSplitPct ? `${d.payoutSplitPct}%` : "—"}</p>
                    </div>
                  </div>

                  {result.matchReasons.length > 0 && (
                    <div className="mb-4">
                      <p className="text-xs text-muted-foreground mb-1.5">Why this firm matches you:</p>
                      <ul className="space-y-1">
                        {result.matchReasons.map((reason, j) => (
                          <li key={j} className="text-sm flex items-start gap-1.5">
                            <span className="text-emerald-500 mt-0.5">✓</span>
                            {reason}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <ButtonLink variant="outline" size="sm" href={`/firms/${result.firm.slug}`} className="flex-1">View Details</ButtonLink>
                    <ButtonLink size="sm" href={`/go/${result.firm.slug}?source=quiz`} target="_blank" className="flex-1">
                      Get Funded <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
                    </ButtonLink>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3 mb-10">
        <ButtonLink variant="outline" href={`/compare?${compareQuery}`} className="flex-1">
          Compare these {results.length} firms →
        </ButtonLink>
        <ButtonLink variant="ghost" href="/quiz" className="flex-1">Retake Quiz</ButtonLink>
      </div>

      {/* Email capture */}
      <Card className="bg-muted/30">
        <CardContent className="pt-6">
          <h3 className="font-semibold mb-1">Save your results + get weekly firm deals</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Get notified when new discount codes drop for your matched firms.
          </p>
          <Suspense>
            <EmailCaptureForm
              source="quiz"
              instruments={answers.instruments}
              accountSize={answers.accountSize}
            />
          </Suspense>
        </CardContent>
      </Card>
    </div>
  );
}
