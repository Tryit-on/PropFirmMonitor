type Firm = {
  id: number;
  name: string;
  slug: string;
  affiliateUrl?: string | null;
  details?: {
    maxDrawdownPct?: string | null;
    dailyDrawdownPct?: string | null;
    payoutSplitPct?: number | null;
    evaluationModel?: string | null;
    instruments?: string[] | null;
    hasFreeRetry?: boolean | null;
    payoutFrequency?: string | null;
  } | null;
  challenges?: { accountSize: number; challengePriceUsd: string }[];
};

export type QuizAnswers = {
  instruments: string[];   // e.g. ["forex", "crypto"]
  accountSize: string;     // "small" | "mid" | "large" | "xlarge"
  riskTolerance: string;   // "conservative" | "moderate" | "aggressive"
  evalModel: string;       // "2-step" | "1-step" | "instant"
  priority: string;        // "cost" | "payout" | "leniency" | "speed" | "retry"
};

export type ScoredFirm = {
  firm: Firm;
  score: number;
  matchReasons: string[];
};

function lowestPrice(challenges?: { accountSize: number; challengePriceUsd: string }[]) {
  if (!challenges?.length) return Infinity;
  return Math.min(...challenges.map((c) => parseFloat(c.challengePriceUsd)));
}

function accountSizeRange(size: string): [number, number] {
  if (size === "small") return [0, 25000];
  if (size === "mid") return [25001, 100000];
  if (size === "large") return [100001, 200000];
  return [200001, Infinity];
}

export function scoreAndRankFirms(firms: Firm[], answers: QuizAnswers): ScoredFirm[] {
  const [minSize, maxSize] = accountSizeRange(answers.accountSize);

  const eligible = firms.filter((f) => {
    // Hard filter: instruments
    const firmInstruments = f.details?.instruments ?? [];
    if (answers.instruments.length > 0) {
      const hasAny = answers.instruments.some((i) => firmInstruments.includes(i));
      if (!hasAny) return false;
    }

    // Hard filter: account size availability
    const sizes = f.challenges?.map((c) => c.accountSize) ?? [];
    const hasSizeInRange = sizes.some((s) => s >= minSize && s <= maxSize);
    if (!hasSizeInRange) return false;

    // Hard filter: evaluation model
    if (answers.evalModel !== "any" && f.details?.evaluationModel !== answers.evalModel) return false;

    return true;
  });

  const scored = eligible.map((firm) => {
    let score = 50;
    const reasons: string[] = [];

    const d = firm.details;

    // Instrument match quality
    const firmInstruments = d?.instruments ?? [];
    const matchCount = answers.instruments.filter((i) => firmInstruments.includes(i)).length;
    if (matchCount === answers.instruments.length && answers.instruments.length > 0) {
      score += 15;
      reasons.push(`Supports all your instruments (${answers.instruments.join(", ")})`);
    } else if (matchCount > 0) {
      score += 8;
    }

    // Risk tolerance vs drawdown
    const maxDD = parseFloat(d?.maxDrawdownPct ?? "0");
    if (answers.riskTolerance === "conservative" && maxDD <= 5) {
      score += 10;
      reasons.push("Conservative drawdown rules suit your risk profile");
    } else if (answers.riskTolerance === "moderate" && maxDD >= 5 && maxDD <= 8) {
      score += 10;
      reasons.push("Moderate drawdown rules match your trading style");
    } else if (answers.riskTolerance === "aggressive" && maxDD >= 8) {
      score += 10;
      reasons.push("Lenient drawdown rules give you room to trade aggressively");
    }

    // Priority scoring
    if (answers.priority === "cost") {
      const price = lowestPrice(firm.challenges);
      if (price < 150) { score += 20; reasons.push("Low challenge fee"); }
      else if (price < 250) { score += 12; }
      else if (price < 400) { score += 6; }
    }

    if (answers.priority === "payout") {
      const split = d?.payoutSplitPct ?? 0;
      if (split >= 90) { score += 20; reasons.push(`High ${split}% profit split`); }
      else if (split >= 80) { score += 12; reasons.push(`${split}% profit split`); }
      else if (split >= 70) { score += 6; }
    }

    if (answers.priority === "leniency") {
      const dd = parseFloat(d?.maxDrawdownPct ?? "0");
      if (dd >= 10) { score += 20; reasons.push("Very lenient max drawdown"); }
      else if (dd >= 8) { score += 12; }
    }

    if (answers.priority === "speed") {
      const freq = d?.payoutFrequency ?? "";
      if (freq.includes("weekly")) { score += 20; reasons.push("Weekly payouts"); }
      else if (freq.includes("bi-weekly")) { score += 12; }
      else if (freq.includes("on-demand")) { score += 8; }
    }

    if (answers.priority === "retry" && d?.hasFreeRetry) {
      score += 20;
      reasons.push("Free retry available");
    }

    // Evaluation model bonus
    if (d?.evaluationModel === answers.evalModel) {
      score += 5;
    }

    return { firm, score, matchReasons: reasons };
  });

  return scored.sort((a, b) => b.score - a.score).slice(0, 3);
}
