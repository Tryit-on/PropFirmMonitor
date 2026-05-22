import type { Metadata } from "next";
import { QuizClient } from "./quiz-client";

export const metadata: Metadata = {
  title: "Find My Prop Firm — 5-Question Quiz",
  description:
    "Answer 5 questions about your trading style and get a personalised shortlist of the best prop firms for you.",
};

export default function QuizPage() {
  return (
    <div className="container mx-auto max-w-2xl px-4 py-16">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold mb-3">Find Your Perfect Prop Firm</h1>
        <p className="text-muted-foreground">
          Answer 5 quick questions and we&apos;ll match you with the best prop firms for your trading style.
        </p>
      </div>
      <QuizClient />
    </div>
  );
}
