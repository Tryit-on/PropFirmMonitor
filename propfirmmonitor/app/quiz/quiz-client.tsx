"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { ArrowLeft, ArrowRight } from "lucide-react";

const STEPS = [
  {
    id: "instruments",
    question: "What do you trade primarily?",
    multi: true,
    options: [
      { value: "forex", label: "Forex pairs", desc: "Major/minor/exotic currency pairs" },
      { value: "futures", label: "Futures", desc: "CME, NQ, ES, CL, etc." },
      { value: "crypto", label: "Crypto", desc: "BTC, ETH, altcoins" },
      { value: "indices", label: "Indices", desc: "US30, SPX, NAS100, DAX" },
      { value: "commodities", label: "Commodities", desc: "Gold, silver, oil" },
    ],
  },
  {
    id: "accountSize",
    question: "What funded account size are you targeting?",
    multi: false,
    options: [
      { value: "small", label: "Under $25k", desc: "Starting out or keeping costs low" },
      { value: "mid", label: "$25k – $100k", desc: "Standard funded account range" },
      { value: "large", label: "$100k – $200k", desc: "Large capital allocation" },
      { value: "xlarge", label: "$200k+", desc: "Maximum capital deployment" },
    ],
  },
  {
    id: "riskTolerance",
    question: "How would you describe your drawdown usage?",
    multi: false,
    options: [
      { value: "conservative", label: "Conservative", desc: "I rarely use more than 2–3% daily" },
      { value: "moderate", label: "Moderate", desc: "I use 3–5% daily on active sessions" },
      { value: "aggressive", label: "Aggressive", desc: "I often use 5%+ — I need room to trade" },
    ],
  },
  {
    id: "evalModel",
    question: "What evaluation model suits you?",
    multi: false,
    options: [
      { value: "2-step", label: "2-Step", desc: "Standard evaluation — lower cost, proven path" },
      { value: "1-step", label: "1-Step", desc: "Faster to funded, slightly higher target" },
      { value: "instant", label: "Instant Funded", desc: "No evaluation — trade live immediately" },
    ],
  },
  {
    id: "priority",
    question: "What matters most to you?",
    multi: false,
    options: [
      { value: "cost", label: "Lowest challenge cost", desc: "I want to minimise upfront spend" },
      { value: "payout", label: "Highest profit split", desc: "I want to keep as much as possible" },
      { value: "leniency", label: "Most lenient rules", desc: "I need maximum drawdown room" },
      { value: "speed", label: "Fastest payouts", desc: "Weekly or on-demand payouts" },
      { value: "retry", label: "Free retry option", desc: "Safety net if I fail the evaluation" },
    ],
  },
];

type Answers = {
  instruments: string[];
  accountSize: string;
  riskTolerance: string;
  evalModel: string;
  priority: string;
};

export function QuizClient() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({
    instruments: [],
    accountSize: "",
    riskTolerance: "",
    evalModel: "",
    priority: "",
  });

  const current = STEPS[step];
  const progress = ((step) / STEPS.length) * 100;

  function getValue(): string | string[] {
    return answers[current.id as keyof Answers];
  }

  function toggle(value: string) {
    if (current.multi) {
      const arr = answers.instruments;
      setAnswers({
        ...answers,
        instruments: arr.includes(value)
          ? arr.filter((v) => v !== value)
          : [...arr, value],
      });
    } else {
      setAnswers({ ...answers, [current.id]: value });
    }
  }

  function isSelected(value: string): boolean {
    const v = getValue();
    return Array.isArray(v) ? v.includes(value) : v === value;
  }

  function canAdvance(): boolean {
    const v = getValue();
    return Array.isArray(v) ? v.length > 0 : v !== "";
  }

  function handleNext() {
    if (step < STEPS.length - 1) {
      setStep(step + 1);
    } else {
      const params = new URLSearchParams({
        instruments: answers.instruments.join(","),
        accountSize: answers.accountSize,
        riskTolerance: answers.riskTolerance,
        evalModel: answers.evalModel,
        priority: answers.priority,
      });
      router.push(`/quiz/results?${params.toString()}`);
    }
  }

  return (
    <div>
      <div className="mb-6">
        <div className="flex justify-between text-xs text-muted-foreground mb-2">
          <span>Question {step + 1} of {STEPS.length}</span>
          <span>{Math.round(progress)}% complete</span>
        </div>
        <Progress value={progress} className="h-1.5" />
      </div>

      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-6">{current.question}</h2>
        <div className="space-y-3">
          {current.options.map((opt) => (
            <button
              key={opt.value}
              onClick={() => toggle(opt.value)}
              className={cn(
                "w-full text-left p-4 rounded-lg border-2 transition-all",
                isSelected(opt.value)
                  ? "border-emerald-500 bg-emerald-500/5"
                  : "border-border hover:border-border/80 hover:bg-muted/30"
              )}
            >
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "w-4 h-4 rounded-full border-2 shrink-0",
                    isSelected(opt.value)
                      ? "border-emerald-500 bg-emerald-500"
                      : "border-muted-foreground"
                  )}
                />
                <div>
                  <p className="font-medium text-sm">{opt.label}</p>
                  <p className="text-xs text-muted-foreground">{opt.desc}</p>
                </div>
              </div>
            </button>
          ))}
        </div>
        {current.multi && (
          <p className="text-xs text-muted-foreground mt-3">Select all that apply</p>
        )}
      </div>

      <div className="flex gap-3">
        {step > 0 && (
          <Button variant="outline" onClick={() => setStep(step - 1)}>
            <ArrowLeft className="h-4 w-4 mr-1" /> Back
          </Button>
        )}
        <Button
          className="flex-1"
          disabled={!canAdvance()}
          onClick={handleNext}
        >
          {step === STEPS.length - 1 ? "See My Matches" : "Next"}
          <ArrowRight className="h-4 w-4 ml-1" />
        </Button>
      </div>
    </div>
  );
}
