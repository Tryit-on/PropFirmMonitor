import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button-link";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Shield, TrendingUp, DollarSign, Clock, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

interface FirmCardProps {
  firm: {
    id: number;
    name: string;
    slug: string;
    affiliateUrl?: string | null;
    details?: {
      maxDrawdownPct?: string | null;
      dailyDrawdownPct?: string | null;
      payoutSplitPct?: number | null;
      payoutFrequency?: string | null;
      evaluationModel?: string | null;
      instruments?: string[] | null;
      hasFreeRetry?: boolean | null;
    } | null;
    challenges?: { accountSize: number; challengePriceUsd: string }[];
  };
  reputationScore?: number | null;
}

const MODEL_LABELS: Record<string, string> = {
  "1-step": "1-Step",
  "2-step": "2-Step",
  "instant": "Instant",
};

function getReputationColor(score: number | null | undefined) {
  if (!score) return "text-muted-foreground";
  if (score >= 90) return "text-emerald-500";
  if (score >= 70) return "text-amber-500";
  return "text-destructive";
}

function lowestChallengePrice(
  challenges: { accountSize: number; challengePriceUsd: string }[] | undefined
) {
  if (!challenges?.length) return null;
  return Math.min(...challenges.map((c) => parseFloat(c.challengePriceUsd)));
}

export function FirmCard({ firm, reputationScore }: FirmCardProps) {
  const lowestPrice = lowestChallengePrice(firm.challenges);
  const instruments = firm.details?.instruments ?? [];

  return (
    <Card className="flex flex-col border-border/50 hover:border-border transition-colors">
      <CardContent className="pt-6 flex-1">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h3 className="font-semibold text-lg leading-tight">{firm.name}</h3>
            {firm.details?.evaluationModel && (
              <Badge variant="secondary" className="mt-1 text-xs">
                {MODEL_LABELS[firm.details.evaluationModel] ?? firm.details.evaluationModel}
              </Badge>
            )}
          </div>
          {reputationScore !== null && reputationScore !== undefined && (
            <div className="text-right">
              <span className={cn("text-sm font-bold", getReputationColor(reputationScore))}>
                {reputationScore}%
              </span>
              <p className="text-xs text-muted-foreground">payout rate</p>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Shield className="h-3.5 w-3.5 shrink-0" />
            <span>
              {firm.details?.maxDrawdownPct ? `${firm.details.maxDrawdownPct}% max DD` : "—"}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <TrendingUp className="h-3.5 w-3.5 shrink-0" />
            <span>
              {firm.details?.payoutSplitPct ? `${firm.details.payoutSplitPct}% split` : "—"}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <DollarSign className="h-3.5 w-3.5 shrink-0" />
            <span>{lowestPrice ? `From $${lowestPrice}` : "—"}</span>
          </div>
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Clock className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{firm.details?.payoutFrequency ?? "—"}</span>
          </div>
        </div>

        {instruments.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-3">
            {instruments.slice(0, 4).map((i) => (
              <Badge key={i} variant="outline" className="text-xs capitalize">
                {i}
              </Badge>
            ))}
          </div>
        )}

        {firm.details?.hasFreeRetry && (
          <Badge className="mt-2 text-xs bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
            Free Retry
          </Badge>
        )}
      </CardContent>

      <CardFooter className="gap-2 pt-0">
        <ButtonLink variant="outline" size="sm" href={`/firms/${firm.slug}`} className="flex-1">Details</ButtonLink>
        <ButtonLink size="sm" href={`/go/${firm.slug}`} target="_blank" className="flex-1 flex items-center gap-1">
          Get Funded <ExternalLink className="h-3 w-3" />
        </ButtonLink>
      </CardFooter>
    </Card>
  );
}
