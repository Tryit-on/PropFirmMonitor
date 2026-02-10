import { useQuery } from "@tanstack/react-query";
import { Account } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Eye, Plus, Grid3X3, List, TrendingUp, TrendingDown, Settings as SettingsIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useState, useMemo } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface AccountMetrics {
  currentBalance: number;
  totalProfitLoss: number;
  totalProfitLossPercent: number;
  dailyDrawdown: number;
  dailyDrawdownPercent: number;
  totalDrawdown: number;
  totalDrawdownPercent: number;
  winRate: number;
  profitFactor: number;
  closedTrades: number;
}

interface AccountWithMetrics extends Account {
  metrics?: AccountMetrics;
}

export default function Accounts() {
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
  const [sortBy, setSortBy] = useState<"name" | "balance" | "pnl" | "drawdown">("name");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  const { data: accounts = [], isLoading } = useQuery<Account[]>({
    queryKey: ["/api/accounts"],
  });

  const accountMetricsQueries = useQuery({
    queryKey: ["/api/all-metrics"],
    queryFn: async () => {
      const metricsPromises = accounts.map(account =>
        fetch(`/api/metrics/${account.id}`)
          .then(res => res.ok ? res.json() : null)
          .catch(() => null)
      );
      return await Promise.all(metricsPromises);
    },
    enabled: accounts.length > 0,
  });

  const accountsWithMetrics: AccountWithMetrics[] = useMemo(() => {
    return accounts.map((account, index) => ({
      ...account,
      metrics: accountMetricsQueries.data?.[index] || undefined,
    }));
  }, [accounts, accountMetricsQueries.data]);

  const sortedAccounts = useMemo(() => {
    const sorted = [...accountsWithMetrics].sort((a, b) => {
      let aValue, bValue;
      
      switch (sortBy) {
        case "name":
          aValue = a.name;
          bValue = b.name;
          break;
        case "balance":
          aValue = a.metrics?.currentBalance || parseFloat(a.currentBalance);
          bValue = b.metrics?.currentBalance || parseFloat(b.currentBalance);
          break;
        case "pnl":
          aValue = a.metrics?.totalProfitLoss || 0;
          bValue = b.metrics?.totalProfitLoss || 0;
          break;
        case "drawdown":
          aValue = a.metrics?.totalDrawdownPercent || 0;
          bValue = b.metrics?.totalDrawdownPercent || 0;
          break;
        default:
          return 0;
      }

      if (typeof aValue === "string" && typeof bValue === "string") {
        return sortOrder === "asc" 
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }

      return sortOrder === "asc"
        ? (aValue as number) - (bValue as number)
        : (bValue as number) - (aValue as number);
    });

    return sorted;
  }, [accountsWithMetrics, sortBy, sortOrder]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-chart-2";
      case "violated":
        return "bg-destructive";
      case "passed":
        return "bg-chart-1";
      default:
        return "bg-muted";
    }
  };

  if (isLoading) {
    return (
      <div className="p-8 space-y-6">
        <Skeleton className="h-12 w-64" />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      </div>
    );
  }

  const toggleSort = (column: typeof sortBy) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(column);
      setSortOrder("asc");
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">All Accounts</h1>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 border rounded-md p-1">
            <Button
              variant={viewMode === "grid" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("grid")}
              className="h-7 px-2"
            >
              <Grid3X3 className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === "table" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("table")}
              className="h-7 px-2"
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
          <Link href="/new-account">
            <Button data-testid="button-create-account">
              <Plus className="h-4 w-4 mr-2" />
              New Account
            </Button>
          </Link>
        </div>
      </div>

      {accounts.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-lg font-medium">No Accounts Yet</p>
            <p className="text-sm text-muted-foreground mt-2 mb-4">
              Create your first trading account to get started
            </p>
            <Link href="/new-account">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Create Account
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : viewMode === "grid" ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {sortedAccounts.map((account) => (
            <Card key={account.id} className="hover-elevate" data-testid={`card-account-${account.id}`}>
              <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-3">
                <div className="space-y-1 flex-1">
                  <CardTitle className="text-lg">{account.name}</CardTitle>
                  <p className="text-sm text-muted-foreground">{account.propFirm}</p>
                </div>
                <Badge className={`${getStatusColor(account.status)} text-xs`}>
                  {account.status}
                </Badge>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground">Balance</p>
                    <p className="text-lg font-bold tabular-nums">
                      ${(account.metrics?.currentBalance || parseFloat(account.currentBalance)).toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">P/L</p>
                    <p className={`text-lg font-bold tabular-nums ${
                      account.metrics?.totalProfitLoss && account.metrics.totalProfitLoss >= 0 
                        ? "text-chart-2" 
                        : "text-destructive"
                    }`}>
                      {account.metrics?.totalProfitLoss !== undefined 
                        ? `$${account.metrics.totalProfitLoss.toFixed(2)}`
                        : "-"
                      }
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Win Rate</span>
                    <span className="font-medium tabular-nums">
                      {account.metrics?.winRate !== undefined ? `${account.metrics.winRate.toFixed(1)}%` : "-"}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Drawdown</span>
                    <span className="font-medium tabular-nums">
                      {account.metrics?.totalDrawdownPercent !== undefined 
                        ? `${account.metrics.totalDrawdownPercent.toFixed(1)}%`
                        : "-"
                      }
                    </span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Trades</span>
                    <span className="font-medium tabular-nums">
                      {account.metrics?.closedTrades || 0}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Link href="/" className="flex-1">
                    <Button variant="outline" className="w-full bg-primary/10 border-primary/20 text-primary" size="sm" data-testid={`button-view-${account.id}`}>
                      <Eye className="h-3 w-3 mr-2" />
                      View
                    </Button>
                  </Link>
                  <Link href={`/account/${account.id}/settings`}>
                    <Button variant="ghost" size="sm" data-testid={`button-settings-${account.id}`}>
                      <SettingsIcon className="h-3 w-3" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="cursor-pointer" onClick={() => toggleSort("name")}>
                  Account Name {sortBy === "name" && (sortOrder === "asc" ? "↑" : "↓")}
                </TableHead>
                <TableHead>Prop Firm</TableHead>
                <TableHead className="cursor-pointer text-right" onClick={() => toggleSort("balance")}>
                  Balance {sortBy === "balance" && (sortOrder === "asc" ? "↑" : "↓")}
                </TableHead>
                <TableHead className="cursor-pointer text-right" onClick={() => toggleSort("pnl")}>
                  P/L {sortBy === "pnl" && (sortOrder === "asc" ? "↑" : "↓")}
                </TableHead>
                <TableHead className="text-right">Win Rate</TableHead>
                <TableHead className="cursor-pointer text-right" onClick={() => toggleSort("drawdown")}>
                  Drawdown {sortBy === "drawdown" && (sortOrder === "asc" ? "↑" : "↓")}
                </TableHead>
                <TableHead className="text-right">Trades</TableHead>
                <TableHead>Status</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedAccounts.map((account) => (
                <TableRow key={account.id} className="hover-elevate">
                  <TableCell className="font-medium">{account.name}</TableCell>
                  <TableCell>{account.propFirm}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    ${(account.metrics?.currentBalance || parseFloat(account.currentBalance)).toLocaleString()}
                  </TableCell>
                  <TableCell className={`text-right tabular-nums ${
                    account.metrics?.totalProfitLoss && account.metrics.totalProfitLoss >= 0 
                      ? "text-chart-2" 
                      : "text-destructive"
                  }`}>
                    {account.metrics?.totalProfitLoss !== undefined 
                      ? `$${account.metrics.totalProfitLoss.toFixed(2)}`
                      : "-"
                    }
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {account.metrics?.winRate !== undefined ? `${account.metrics.winRate.toFixed(1)}%` : "-"}
                  </TableCell>
                  <TableCell className={`text-right tabular-nums ${
                    account.metrics?.totalDrawdownPercent && account.metrics.totalDrawdownPercent > 50
                      ? "text-destructive"
                      : ""
                  }`}>
                    {account.metrics?.totalDrawdownPercent !== undefined 
                      ? `${account.metrics.totalDrawdownPercent.toFixed(1)}%`
                      : "-"
                    }
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {account.metrics?.closedTrades || 0}
                  </TableCell>
                  <TableCell>
                    <Badge className={`${getStatusColor(account.status)} text-xs`}>
                      {account.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Link href="/">
                        <Button variant="ghost" size="sm" data-testid={`button-view-${account.id}`}>
                          <Eye className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Link href={`/account/${account.id}/settings`}>
                        <Button variant="ghost" size="sm" data-testid={`button-settings-${account.id}`}>
                          <SettingsIcon className="h-4 w-4" />
                        </Button>
                      </Link>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
}
