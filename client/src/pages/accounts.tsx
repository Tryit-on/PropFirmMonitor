import { useQuery } from "@tanstack/react-query";
import { Account } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Eye, Plus } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Accounts() {
  const { data: accounts = [], isLoading } = useQuery<Account[]>({
    queryKey: ["/api/accounts"],
  });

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

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">All Accounts</h1>
        <Link href="/new-account">
          <Button data-testid="button-create-account">
            <Plus className="h-4 w-4 mr-2" />
            New Account
          </Button>
        </Link>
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
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {accounts.map((account) => (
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
                      ${parseFloat(account.currentBalance).toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Phase</p>
                    <p className="text-lg font-bold tabular-nums">
                      {account.phase || "-"}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Max Daily Loss</span>
                    <span className="font-medium tabular-nums">
                      ${parseFloat(account.maxDailyLoss).toFixed(0)}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Max Drawdown</span>
                    <span className="font-medium tabular-nums">
                      ${parseFloat(account.maxTotalDrawdown).toFixed(0)}
                    </span>
                  </div>
                  {account.profitTarget && (
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Profit Target</span>
                      <span className="font-medium tabular-nums">
                        ${parseFloat(account.profitTarget).toFixed(0)}
                      </span>
                    </div>
                  )}
                </div>

                <Link href="/">
                  <Button variant="outline" className="w-full" size="sm" data-testid={`button-view-${account.id}`}>
                    <Eye className="h-3 w-3 mr-2" />
                    View Details
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
