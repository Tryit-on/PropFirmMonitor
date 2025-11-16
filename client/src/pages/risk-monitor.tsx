import { useQuery } from "@tanstack/react-query";
import { Account, Trade, AiWarning } from "@shared/schema";
import { DrawdownProgress } from "@/components/drawdown-progress";
import { AiWarningCard } from "@/components/ai-warning-card";
import { AccountSelector } from "@/components/account-selector";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, XCircle, AlertTriangle } from "lucide-react";
import { useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export default function RiskMonitor() {
  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null);

  const { data: accounts = [], isLoading: accountsLoading } = useQuery<Account[]>({
    queryKey: ["/api/accounts"],
  });

  const { data: trades = [] } = useQuery<Trade[]>({
    queryKey: ["/api/trades", { accountId: selectedAccountId }],
    enabled: !!selectedAccountId,
  });

  const { data: warnings = [] } = useQuery<AiWarning[]>({
    queryKey: ["/api/warnings", { accountId: selectedAccountId }],
    enabled: !!selectedAccountId,
  });

  const selectedAccount = accounts.find((a) => a.id === selectedAccountId);

  const calculateDrawdown = () => {
    if (!selectedAccount) return { daily: 0, total: 0 };
    
    const closedTrades = trades.filter((t) => t.status === "closed");
    const totalPL = closedTrades.reduce((sum, t) => sum + parseFloat(t.profitLoss || "0"), 0);
    const currentBalance = parseFloat(selectedAccount.currentBalance);
    const initialBalance = parseFloat(selectedAccount.initialBalance);
    
    const dailyTrades = closedTrades.filter((t) => {
      const tradeDate = new Date(t.closedAt!);
      const today = new Date();
      return tradeDate.toDateString() === today.toDateString();
    });
    const dailyPL = dailyTrades.reduce((sum, t) => sum + parseFloat(t.profitLoss || "0"), 0);
    
    return {
      daily: Math.abs(Math.min(dailyPL, 0)),
      total: Math.abs(initialBalance - currentBalance),
    };
  };

  const drawdown = selectedAccount ? calculateDrawdown() : null;

  const ruleCompliance = selectedAccount ? [
    {
      rule: "Daily Loss Limit",
      compliant: drawdown ? drawdown.daily < parseFloat(selectedAccount.maxDailyLoss) : true,
      current: drawdown ? drawdown.daily : 0,
      limit: parseFloat(selectedAccount.maxDailyLoss || "0"),
    },
    {
      rule: "Total Drawdown Limit",
      compliant: drawdown ? drawdown.total < parseFloat(selectedAccount.maxTotalDrawdown) : true,
      current: drawdown ? drawdown.total : 0,
      limit: parseFloat(selectedAccount.maxTotalDrawdown || "0"),
    },
    {
      rule: "Profit Target",
      compliant: selectedAccount.profitTarget ? parseFloat(selectedAccount.currentBalance) >= parseFloat(selectedAccount.profitTarget) : true,
      current: parseFloat(selectedAccount.currentBalance),
      limit: parseFloat(selectedAccount.profitTarget || "0"),
      isTarget: true,
    },
  ] : [];

  if (accountsLoading) {
    return (
      <div className="p-8 space-y-6">
        <Skeleton className="h-12 w-64" />
        <div className="grid gap-4 lg:grid-cols-2">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      </div>
    );
  }

  if (!selectedAccountId && accounts.length > 0) {
    setSelectedAccountId(accounts[0].id);
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Risk Monitor</h1>
        <AccountSelector
          accounts={accounts}
          selectedAccountId={selectedAccountId}
          onAccountChange={setSelectedAccountId}
        />
      </div>

      {selectedAccount && drawdown && (
        <>
          <div className="grid gap-4 lg:grid-cols-2">
            <DrawdownProgress
              title="Daily Drawdown"
              currentValue={drawdown.daily}
              maxValue={parseFloat(selectedAccount.maxDailyLoss)}
              warningThreshold={0.75}
            />
            <DrawdownProgress
              title="Total Drawdown"
              currentValue={drawdown.total}
              maxValue={parseFloat(selectedAccount.maxTotalDrawdown)}
              warningThreshold={0.8}
            />
          </div>

          <Card data-testid="card-rule-compliance">
            <CardHeader>
              <CardTitle>Rule Compliance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {ruleCompliance.map((item, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 rounded-md bg-muted/50"
                    data-testid={`compliance-${item.rule.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    <div className="flex items-center gap-3">
                      {item.compliant ? (
                        <CheckCircle2 className="h-5 w-5 text-chart-2" />
                      ) : (
                        <XCircle className="h-5 w-5 text-destructive" />
                      )}
                      <div>
                        <p className="font-medium text-sm">{item.rule}</p>
                        <p className="text-xs text-muted-foreground">
                          {item.isTarget ? "Target" : "Current"}: ${item.current.toFixed(2)} / Limit: ${item.limit.toFixed(2)}
                        </p>
                      </div>
                    </div>
                    <Badge variant={item.compliant ? "default" : "destructive"} className="text-xs">
                      {item.compliant ? "Compliant" : "Violated"}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-ai-warnings">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                AI Risk Warnings
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {warnings.filter((w) => !w.dismissed).length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <CheckCircle2 className="h-12 w-12 mx-auto mb-3 text-chart-2" />
                    <p>No active warnings. Your trading is within safe parameters.</p>
                  </div>
                ) : (
                  warnings
                    .filter((w) => !w.dismissed)
                    .map((warning) => (
                      <AiWarningCard key={warning.id} warning={warning} />
                    ))
                )}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
