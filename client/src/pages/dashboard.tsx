import { useQuery } from "@tanstack/react-query";
import { Account, Trade } from "@shared/schema";
import { MetricCard } from "@/components/metric-card";
import { EquityCurveChart } from "@/components/equity-curve-chart";
import { TradesTable } from "@/components/trades-table";
import { AccountSelector } from "@/components/account-selector";
import { TradeEntryDialog } from "@/components/trade-entry-dialog";
import { DollarSign, TrendingUp, Target, Activity } from "lucide-react";
import { useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null);

  const { data: accounts = [], isLoading: accountsLoading } = useQuery<Account[]>({
    queryKey: ["/api/accounts"],
  });

  const { data: trades = [], isLoading: tradesLoading } = useQuery<Trade[]>({
    queryKey: ["/api/trades", { accountId: selectedAccountId }],
    enabled: !!selectedAccountId,
  });

  const selectedAccount = accounts.find((a) => a.id === selectedAccountId);

  const calculateMetrics = () => {
    const closedTrades = trades.filter((t) => t.status === "closed");
    const totalPL = closedTrades.reduce((sum, t) => sum + parseFloat(t.profitLoss || "0"), 0);
    const winningTrades = closedTrades.filter((t) => parseFloat(t.profitLoss || "0") > 0);
    const winRate = closedTrades.length > 0 ? (winningTrades.length / closedTrades.length) * 100 : 0;
    const dailyPL = closedTrades
      .filter((t) => {
        const tradeDate = new Date(t.closedAt!);
        const today = new Date();
        return tradeDate.toDateString() === today.toDateString();
      })
      .reduce((sum, t) => sum + parseFloat(t.profitLoss || "0"), 0);

    return { totalPL, winRate, dailyPL, closedTradesCount: closedTrades.length };
  };

  const metrics = selectedAccount ? calculateMetrics() : null;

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

  if (!selectedAccountId && accounts.length > 0) {
    setSelectedAccountId(accounts[0].id);
  }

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
              title="Daily P&L"
              value={`$${metrics.dailyPL.toFixed(2)}`}
              subtitle="Today's performance"
              icon={<DollarSign className="h-4 w-4" />}
              valueColor={metrics.dailyPL >= 0 ? "text-chart-2" : "text-destructive"}
            />
            <MetricCard
              title="Total P&L"
              value={`$${metrics.totalPL.toFixed(2)}`}
              subtitle={`${metrics.closedTradesCount} trades closed`}
              icon={<TrendingUp className="h-4 w-4" />}
              valueColor={metrics.totalPL >= 0 ? "text-chart-2" : "text-destructive"}
            />
            <MetricCard
              title="Win Rate"
              value={`${metrics.winRate.toFixed(1)}%`}
              subtitle="Overall success rate"
              icon={<Target className="h-4 w-4" />}
            />
            <MetricCard
              title="Current Balance"
              value={`$${parseFloat(selectedAccount.currentBalance).toLocaleString()}`}
              subtitle={selectedAccount.propFirm}
              icon={<Activity className="h-4 w-4" />}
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
