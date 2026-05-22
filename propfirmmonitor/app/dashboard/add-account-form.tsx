"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

type FirmOption = {
  id: number;
  name: string;
  details?: {
    accountSizes?: number[] | null;
    maxDrawdownPct?: string | null;
  } | null;
};

export function AddAccountForm({
  firms,
  userId,
  trigger,
}: {
  firms: FirmOption[];
  userId: number;
  trigger: React.ReactElement;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [firmId, setFirmId] = useState("");
  const [accountSize, setAccountSize] = useState("");
  const [phase, setPhase] = useState<"evaluation" | "funded">("evaluation");
  const [startingBalance, setStartingBalance] = useState("");
  const [currentBalance, setCurrentBalance] = useState("");
  const [alertThreshold, setAlertThreshold] = useState("80");

  const selectedFirm = firms.find((f) => f.id === parseInt(firmId));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!firmId || !accountSize || !startingBalance || !currentBalance) return;
    setLoading(true);
    const res = await fetch("/api/accounts/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        firmId: parseInt(firmId),
        accountSize: parseInt(accountSize),
        phase,
        startingBalance: parseFloat(startingBalance),
        currentBalance: parseFloat(currentBalance),
        drawdownAlertThreshold: parseInt(alertThreshold),
      }),
    });
    setLoading(false);
    if (res.ok) {
      toast.success("Account added!");
      setOpen(false);
      setFirmId(""); setAccountSize(""); setStartingBalance(""); setCurrentBalance("");
      router.refresh();
    } else {
      toast.error("Failed to add account.");
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger} />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Funded Account</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div>
            <Label>Prop Firm</Label>
            <select
              value={firmId}
              onChange={(e) => setFirmId(e.target.value)}
              required
              className="mt-1 block w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="">Select firm...</option>
              {firms.map((f) => (
                <option key={f.id} value={f.id}>{f.name}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Account Size ($)</Label>
              <Input
                type="number"
                value={accountSize}
                onChange={(e) => setAccountSize(e.target.value)}
                placeholder="e.g. 100000"
                required
                className="mt-1"
              />
            </div>
            <div>
              <Label>Phase</Label>
              <select
                value={phase}
                onChange={(e) => setPhase(e.target.value as "evaluation" | "funded")}
                className="mt-1 block w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="evaluation">Evaluation</option>
                <option value="funded">Funded</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Starting Balance ($)</Label>
              <Input
                type="number"
                step="0.01"
                value={startingBalance}
                onChange={(e) => {
                  setStartingBalance(e.target.value);
                  if (!currentBalance) setCurrentBalance(e.target.value);
                }}
                placeholder={accountSize || "100000"}
                required
                className="mt-1"
              />
            </div>
            <div>
              <Label>Current Balance ($)</Label>
              <Input
                type="number"
                step="0.01"
                value={currentBalance}
                onChange={(e) => setCurrentBalance(e.target.value)}
                placeholder={startingBalance || "100000"}
                required
                className="mt-1"
              />
            </div>
          </div>

          <div>
            <Label>Alert when drawdown reaches (% of limit)</Label>
            <Input
              type="number"
              min="50"
              max="100"
              value={alertThreshold}
              onChange={(e) => setAlertThreshold(e.target.value)}
              className="mt-1"
            />
            <p className="text-xs text-muted-foreground mt-1">
              {selectedFirm?.details?.maxDrawdownPct
                ? `At ${alertThreshold}% of ${selectedFirm.details.maxDrawdownPct}% = ${(parseFloat(alertThreshold) / 100 * parseFloat(selectedFirm.details.maxDrawdownPct)).toFixed(2)}% drawdown reached`
                : "e.g. 80 = alert when 80% of max drawdown is used"}
            </p>
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Adding..." : "Add Account"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
