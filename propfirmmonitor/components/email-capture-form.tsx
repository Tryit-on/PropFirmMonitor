"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export function EmailCaptureForm({
  source,
  instruments,
  accountSize,
}: {
  source: string;
  instruments?: string[];
  accountSize?: string;
}) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    const res = await fetch("/api/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, source, instruments, accountSize }),
    });
    setLoading(false);
    if (res.ok) {
      setDone(true);
      toast.success("You're subscribed! Check your email for your results.");
    } else {
      toast.error("Failed to subscribe. Please try again.");
    }
  }

  if (done) {
    return (
      <p className="text-sm text-emerald-600 font-medium">
        You&apos;re subscribed! Your results have been saved.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <Input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="your@email.com"
        required
        className="flex-1"
      />
      <Button type="submit" disabled={loading}>
        {loading ? "..." : "Save Results"}
      </Button>
    </form>
  );
}
