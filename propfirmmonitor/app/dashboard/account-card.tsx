"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Link from "next/link";
import { AlertTriangle, TrendingDown, RefreshCw } from "lucide-react";

type Account = {
  id: number;
  firmId: number;
  accountSize: number;
  phase: string | null;
  currentBalance: string | null;
  startingBalance: string | null;
  highWaterMark: string | null;
  currentDrawdownPct: string | null;
  dailyDrawdownUsedPct: string | null;
  drawdownAlertThreshold: number | null;
  dailyAlertThreshold: number | null;
  firm: {
    name: string;
    slug: string;
    details?: {
      maxDrawdownPct?: string | null;
      dailyDrawdownPct?: string | null;
    } | null;
  };
};

function DrawdownBar({
  used,
  max,
  threshold,
  label,
}: {
  used: number;
  max: number;
  threshold: number;
  label: string;
}) {
  const pct = max > 0 ? Math.min((used / max) * 100, 100) : 0;
  const color =
    pct >= threshold
      ? "bg-destructive"
      : pct >= threshold * 0.8
      ? "bg-amber-500"
      : "bg-emerald-500";

  return (
    <div>
      <div className="flex justify-between text-xs text-muted-foreground mb-1">
        <span>{label}</span>
        <span className={pct >= threshold ? "text-destructive font-bold" : ""}>
          {used.toFixed(2)}% / {max}%
        </span>
      </div>
      <div className="h-2 bg-muted rounded-full overflow-hidden">
        <div
          className={cn("h-full rounded-full transition-all", color)}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function AccountCard({ account }: { account: Account }) {
  const router = useRouter();
  const [newBalance, setNewBalance] = useState("");
  const [updating, setUpdating] = useState(false);
  const [showUpdate, setShowUpdate] = useState(false);

  const maxDD = parseFloat(account.firm.details?.maxDrawdownPct ?? "0");
  const dailyMax = parseFloat(account.firm.details?.dailyDrawdownPct ?? "0");
  const currentDD = parseFloat(account.currentDrawdownPct ?? "0");
  const dailyDD = parseFloat(account.dailyDrawdownUsedPct ?? "0");
  const threshold = account.drawdownAlertThreshold ?? 80;

  const isAtRisk = maxDD > 0 && (currentDD / maxDD) * 100 >= threshold;
  const balance = parseFloat(account.currentBalance ?? "0");

  async function updateBalance() {
    if (!newBalance) return;
    setUpdating(true);
    const res = await fetch(`/api/accounts/${account.id}/update-balance`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ balance: parseFloat(newBalance) }),
    });
    setUpdating(false);
    if (res.ok) {
      toast.success("Balance updated.");
      setNewBalance("");
      setShowUpdate(false);
      router.refresh();
    } else {
      toast.error("Failed to update.");
    }
  }

  return (
    <Card className={cn("relative", isAtRisk && "border-destructive/50 bg-destructive/5")}>
      {isAtRisk && (
        <div className="absolute top-3 right-3">
          <AlertTriangle className="h-4 w-4 text-destructive" />
        </div>
      )}
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-base">
              <Link href={`/firms/${account.firm.slug}`} className="hover:underline">
                {account.firm.name}
              </Link>
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              ${account.accountSize.toLocaleString()} ·{" "}
              <Badge variant="outline" className="text-xs capitalize">
                {account.phase}
              </Badge>
            </p>
          </div>
          <div className="text-right">
            <p className="text-lg font-bold">${balance.toLocaleString("en-US", { minimumFractionDigits: 2 })}</p>
            <p className="text-xs text-muted-foreground">Current Balance</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {maxDD > 0 && (
          <DrawdownBar
            used={currentDD}
            max={maxDD}
            threshold={threshold}
            label="Max Drawdown Used"
          />
        )}
        {dailyMax > 0 && (
          <DrawdownBar
            used={dailyDD}
            max={dailyMax}
            threshold={account.dailyAlertThreshold ?? 80}
            label="Daily Drawdown Used"
          />
        )}

        {showUpdate ? (
          <div className="flex gap-2 mt-2">
            <Input
              type="number"
              step="0.01"
              value={newBalance}
              onChange={(e) => setNewBalance(e.target.value)}
              placeholder="New balance"
              className="flex-1 h-8 text-sm"
            />
            <Button size="sm" onClick={updateBalance} disabled={updating}>
              {updating ? "..." : "Save"}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setShowUpdate(false)}>
              Cancel
            </Button>
          </div>
        ) : (
          <Button
            size="sm"
            variant="outline"
            className="w-full"
            onClick={() => setShowUpdate(true)}
          >
            <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
            Update Balance
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
