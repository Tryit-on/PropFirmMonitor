"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

const STATUS_OPTIONS = [
  { value: "paid", label: "Paid on time" },
  { value: "delayed", label: "Delayed" },
  { value: "denied", label: "Denied / refused" },
  { value: "pending", label: "Still waiting" },
];

export function PayoutReportForm({
  firmId,
  firmName,
}: {
  firmId: number;
  firmName: string;
}) {
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [status, setStatus] = useState("");
  const [amountUsd, setAmountUsd] = useState("");
  const [daysToPay, setDaysToPay] = useState("");
  const [notes, setNotes] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!status) return;
    setLoading(true);
    const res = await fetch("/api/payouts/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        firmId,
        status,
        amountUsd: amountUsd ? parseFloat(amountUsd) : null,
        daysToPay: daysToPay ? parseInt(daysToPay) : null,
        notes: notes || null,
      }),
    });
    setLoading(false);
    if (res.ok) {
      setDone(true);
      toast.success("Report submitted — it will appear after review.");
    } else {
      toast.error("Failed to submit. Please try again.");
    }
  }

  if (done) {
    return (
      <p className="text-sm text-emerald-600">
        Thanks for your report! It will appear after our team verifies it.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <Label className="text-xs">Status</Label>
        <div className="mt-1 space-y-1.5">
          {STATUS_OPTIONS.map((opt) => (
            <label key={opt.value} className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="radio"
                name="status"
                value={opt.value}
                checked={status === opt.value}
                onChange={() => setStatus(opt.value)}
                required
                className="text-emerald-500"
              />
              {opt.label}
            </label>
          ))}
        </div>
      </div>
      <div>
        <Label htmlFor="amount" className="text-xs">Approx. amount ($, optional)</Label>
        <Input
          id="amount"
          type="number"
          step="1"
          value={amountUsd}
          onChange={(e) => setAmountUsd(e.target.value)}
          placeholder="e.g. 500"
          className="mt-1 h-8 text-sm"
        />
      </div>
      <div>
        <Label htmlFor="days" className="text-xs">Days to pay (optional)</Label>
        <Input
          id="days"
          type="number"
          value={daysToPay}
          onChange={(e) => setDaysToPay(e.target.value)}
          placeholder="e.g. 3"
          className="mt-1 h-8 text-sm"
        />
      </div>
      <div>
        <Label htmlFor="notes" className="text-xs">Notes (optional)</Label>
        <textarea
          id="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Brief experience..."
          maxLength={300}
          rows={3}
          className="mt-1 block w-full rounded-md border border-input bg-background px-3 py-2 text-sm resize-none"
        />
      </div>
      <Button type="submit" className="w-full" size="sm" disabled={loading || !status}>
        {loading ? "Submitting..." : "Submit Report"}
      </Button>
      <p className="text-xs text-muted-foreground text-center">
        Reports are reviewed before publishing.
      </p>
    </form>
  );
}
