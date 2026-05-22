import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Account, Trade, AiWarning } from "@shared/schema";
import { DrawdownProgress } from "@/components/drawdown-progress";
import { AiWarningCard } from "@/components/ai-warning-card";
import { apiRequest } from "@/lib/queryClient";
import { AccountSelector } from "@/components/account-selector";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle, AlertTriangle, RefreshCw } from "lucide-react";
import { useState, useEffect } from "react";
import { Skeleton } from "@/components/ui/skeleton";

interface AccountMetrics {
  currentBalance: number;
  initialBalance: number;
  totalProfitLoss: number;
  totalProfitLossPercent: number;
  dailyDrawdown: number;
  dailyDrawdownPercent: number;
  totalDrawdown: number;
  totalDrawdownPercent: number;
  maxDailyLoss: number;
  maxTotalDrawdown: number;
  totalTrades: number;
  openTrades: number;
  closedTrades: number;
  winningTrades: number;
  losingTrades: number;
  winRate: number;
  profitFactor: number;
  expectancy: number;
  avgWin: number;
  avgLoss: number;
  largestWin: number;
  largestLoss: number;
  riskRewardRatio: number;
  dailyTradesCount: number;
  equityCurve: Array<{ date: string; balance: number }>;
}

export default function RiskMonitor() {
  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const { data: accounts = [], isLoading: accountsLoading } = useQuery<Account[]>({
    queryKey: ["/api/accounts"],
  });

  const { data: trades = [] } = useQuery<Trade[]>({
    queryKey: ["/api/trades", { accountId: selectedAccountId }],
    enabled: !!selectedAccountId,
  });

  const { data: metrics } = useQuery<AccountMetrics>({
    queryKey: [`/api/metrics/${selectedAccountId}`],
    enabled: !!selectedAccountId,
  });

  const { data: warnings = [] } = useQuery<AiWarning[]>({
    queryKey: ["/api/warnings", { accountId: selectedAccountId }],
    enabled: !!selectedAccountId,
  });

  const dismissWarningMutation = useMutation({
    mutationFn: async (warningId: string) => {
      return await apiRequest("PUT", `/api/warnings/${warningId}/dismiss`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/warnings"] });
    },
  });

  const generateWarningsMutation = useMutation({
    mutationFn: async (accountId: string) => {
      return await apiRequest("POST", `/api/warnings/generate/${accountId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/warnings"] });
    },
  });

  const selectedAccount = accounts.find((a) => a.id === selectedAccountId);

  const drawdown = metrics ? {
    daily: metrics.dailyDrawdown,
    total: metrics.totalDrawdown,
  } : null;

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

  useEffect(() => {
    if (!selectedAccountId && accounts.length > 0) {
      setSelectedAccountId(accounts[0].id);
    }
  }, [accounts, selectedAccountId]);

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
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5" />
                  AI Risk Warnings
                </CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => selectedAccountId && generateWarningsMutation.mutate(selectedAccountId)}
                  disabled={generateWarningsMutation.isPending}
                  data-testid="button-generate-warnings"
                >
                  <RefreshCw className={`h-4 w-4 mr-2 ${generateWarningsMutation.isPending ? 'animate-spin' : ''}`} />
                  {generateWarningsMutation.isPending ? "Analyzing..." : "Analyze Risk"}
                </Button>
              </div>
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
                      <AiWarningCard 
                        key={warning.id} 
                        warning={warning} 
                        onDismiss={(id) => dismissWarningMutation.mutate(id)}
                      />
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
