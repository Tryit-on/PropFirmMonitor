"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export function SubmitCodeForm({
  firms,
}: {
  firms: { id: number; name: string }[];
}) {
  const [loading, setLoading] = useState(false);
  const [firmId, setFirmId] = useState("");
  const [code, setCode] = useState("");
  const [discountPct, setDiscountPct] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [submittedBy, setSubmittedBy] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!firmId || !code) return;
    setLoading(true);
    const res = await fetch("/api/discounts/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ firmId: parseInt(firmId), code, discountPct, expiresAt, submittedBy }),
    });
    setLoading(false);
    if (res.ok) {
      toast.success("Code submitted! We'll verify and publish it shortly.");
      setFirmId(""); setCode(""); setDiscountPct(""); setExpiresAt(""); setSubmittedBy("");
    } else {
      toast.error("Failed to submit. Please try again.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <Label htmlFor="firm" className="text-xs">Firm</Label>
        <select
          id="firm"
          value={firmId}
          onChange={(e) => setFirmId(e.target.value)}
          required
          className="mt-1 block w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="">Select a firm...</option>
          {firms.map((f) => (
            <option key={f.id} value={f.id}>{f.name}</option>
          ))}
        </select>
      </div>
      <div>
        <Label htmlFor="code" className="text-xs">Discount Code</Label>
        <Input
          id="code"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="e.g. SAVE20"
          required
          className="mt-1 font-mono"
        />
      </div>
      <div>
        <Label htmlFor="discount" className="text-xs">Discount % (optional)</Label>
        <Input
          id="discount"
          type="number"
          value={discountPct}
          onChange={(e) => setDiscountPct(e.target.value)}
          placeholder="e.g. 20"
          min="1"
          max="100"
          className="mt-1"
        />
      </div>
      <div>
        <Label htmlFor="expires" className="text-xs">Expiry Date (optional)</Label>
        <Input
          id="expires"
          type="date"
          value={expiresAt}
          onChange={(e) => setExpiresAt(e.target.value)}
          className="mt-1"
        />
      </div>
      <div>
        <Label htmlFor="submitter" className="text-xs">Your name / source (optional)</Label>
        <Input
          id="submitter"
          value={submittedBy}
          onChange={(e) => setSubmittedBy(e.target.value)}
          placeholder="e.g. @tradername"
          className="mt-1"
        />
      </div>
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Submitting..." : "Submit Code"}
      </Button>
    </form>
  );
}
