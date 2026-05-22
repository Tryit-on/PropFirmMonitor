import { useQuery } from "@tanstack/react-query";
import { Account, Trade } from "@shared/schema";
import { MetricCard } from "@/components/metric-card";
import { EquityCurveChart } from "@/components/equity-curve-chart";
import { TradesTable } from "@/components/trades-table";
import { AccountSelector } from "@/components/account-selector";
import { TradeEntryDialog } from "@/components/trade-entry-dialog";
import { DollarSign, TrendingUp, Target, Activity, Percent, TrendingDown } from "lucide-react";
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

export default function Dashboard() {
  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null);

  const { data: accounts = [], isLoading: accountsLoading } = useQuery<Account[]>({
    queryKey: ["/api/accounts"],
  });

  const { data: trades = [], isLoading: tradesLoading } = useQuery<Trade[]>({
    queryKey: ["/api/trades", { accountId: selectedAccountId }],
    enabled: !!selectedAccountId,
  });

  const { data: metrics, isLoading: metricsLoading } = useQuery<AccountMetrics>({
    queryKey: [`/api/metrics/${selectedAccountId}`],
    enabled: !!selectedAccountId,
  });

  const selectedAccount = accounts.find((a) => a.id === selectedAccountId);

  if (accountsLoading) {
    return (
      <div className="p-8 space-y-6">
        <Skeleton className="h-12 w-64" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  if (accounts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8">
        <div className="text-center space-y-4">
          <h2 className="text-2xl font-bold">Welcome to PropWatch</h2>
          <p className="text-muted-foreground max-w-md">
            Get started by creating your first trading account to track risk, monitor challenges, and receive AI-powered insights.
          </p>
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
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <div className="flex items-center gap-3">
          {selectedAccountId && <TradeEntryDialog accountId={selectedAccountId} />}
          <AccountSelector
            accounts={accounts}
            selectedAccountId={selectedAccountId}
            onAccountChange={setSelectedAccountId}
          />
        </div>
      </div>

      {selectedAccount && metrics && (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <MetricCard
              title="Total P&L"
              value={`$${metrics.totalProfitLoss.toFixed(2)}`}
              subtitle={`${metrics.totalProfitLossPercent >= 0 ? '+' : ''}${metrics.totalProfitLossPercent.toFixed(2)}%`}
              icon={<DollarSign className="h-4 w-4" />}
              valueColor={metrics.totalProfitLoss >= 0 ? "text-chart-2" : "text-destructive"}
            />
            <MetricCard
              title="Current Balance"
              value={`$${metrics.currentBalance.toLocaleString()}`}
              subtitle={selectedAccount.propFirm}
              icon={<Activity className="h-4 w-4" />}
            />
            <MetricCard
              title="Win Rate"
              value={`${metrics.winRate.toFixed(1)}%`}
              subtitle={`${metrics.closedTrades} trades`}
              icon={<Target className="h-4 w-4" />}
            />
            <MetricCard
              title="Profit Factor"
              value={metrics.profitFactor.toFixed(2)}
              subtitle={`Expectancy: $${metrics.expectancy.toFixed(2)}`}
              icon={<TrendingUp className="h-4 w-4" />}
              valueColor={metrics.profitFactor >= 1.5 ? "text-chart-2" : metrics.profitFactor >= 1 ? "text-chart-4" : "text-destructive"}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <MetricCard
              title="Daily Drawdown"
              value={`$${metrics.dailyDrawdown.toFixed(2)}`}
              subtitle={`${metrics.dailyDrawdownPercent.toFixed(1)}% of $${metrics.maxDailyLoss}`}
              icon={<TrendingDown className="h-4 w-4" />}
              valueColor={metrics.dailyDrawdownPercent > 80 ? "text-destructive" : metrics.dailyDrawdownPercent > 50 ? "text-chart-4" : "text-muted-foreground"}
            />
            <MetricCard
              title="Total Drawdown"
              value={`$${metrics.totalDrawdown.toFixed(2)}`}
              subtitle={`${metrics.totalDrawdownPercent.toFixed(1)}% of $${metrics.maxTotalDrawdown}`}
              icon={<TrendingDown className="h-4 w-4" />}
              valueColor={metrics.totalDrawdownPercent > 80 ? "text-destructive" : metrics.totalDrawdownPercent > 50 ? "text-chart-4" : "text-muted-foreground"}
            />
            <MetricCard
              title="Avg Win / Loss"
              value={`$${metrics.avgWin.toFixed(2)} / $${metrics.avgLoss.toFixed(2)}`}
              subtitle={`R:R ${metrics.riskRewardRatio.toFixed(2)}`}
              icon={<Percent className="h-4 w-4" />}
            />
            <MetricCard
              title="Largest Win / Loss"
              value={`$${metrics.largestWin.toFixed(2)} / $${metrics.largestLoss.toFixed(2)}`}
              subtitle={`${metrics.winningTrades}W / ${metrics.losingTrades}L`}
              icon={<TrendingUp className="h-4 w-4" />}
            />
          </div>

          <EquityCurveChart
            trades={trades}
            initialBalance={parseFloat(selectedAccount.initialBalance)}
          />

          <TradesTable trades={trades.slice(0, 10)} />
        </>
      )}
    </div>
  );
}
