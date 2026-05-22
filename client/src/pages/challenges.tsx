import { useQuery } from "@tanstack/react-query";
import { Account, Challenge } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AccountSelector } from "@/components/account-selector";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Calendar, Target, TrendingUp, CheckCircle2, Trophy } from "lucide-react";
import { useState, useEffect } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Challenges() {
  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null);

  const { data: accounts = [], isLoading: accountsLoading } = useQuery<Account[]>({
    queryKey: ["/api/accounts"],
  });

  const { data: challenges = [] } = useQuery<Challenge[]>({
    queryKey: ["/api/challenges", { accountId: selectedAccountId }],
    enabled: !!selectedAccountId,
  });

  const selectedAccount = accounts.find((a) => a.id === selectedAccountId);
  const activeChallenge = challenges.find((c) => c.status === "active");

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-chart-1";
      case "passed":
        return "bg-chart-2";
      case "failed":
        return "bg-destructive";
      default:
        return "bg-muted";
    }
  };

  if (accountsLoading) {
    return (
      <div className="p-8 space-y-6">
        <Skeleton className="h-12 w-64" />
        <Skeleton className="h-64" />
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
        <h1 className="text-2xl font-semibold">Challenge Tracker</h1>
        <AccountSelector
          accounts={accounts}
          selectedAccountId={selectedAccountId}
          onAccountChange={setSelectedAccountId}
        />
      </div>

      {selectedAccount && (
        <>
          {activeChallenge ? (
            <Card data-testid="card-active-challenge">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xl">
                    Phase {activeChallenge.phase} Challenge
                  </CardTitle>
                  <Badge className={`${getStatusColor(activeChallenge.status)} text-xs`}>
                    {activeChallenge.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-6 md:grid-cols-3">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Target className="h-4 w-4" />
                      <span>Profit Target</span>
                    </div>
                    <p className="text-2xl font-bold tabular-nums">
                      ${parseFloat(activeChallenge.profitTarget).toLocaleString()}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <TrendingUp className="h-4 w-4" />
                      <span>Current Profit</span>
                    </div>
                    <p className="text-2xl font-bold tabular-nums text-chart-2">
                      ${parseFloat(activeChallenge.currentProfit).toLocaleString()}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      <span>Trading Days</span>
                    </div>
                    <p className="text-2xl font-bold tabular-nums">
                      {activeChallenge.tradingDays}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Progress to Target</span>
                    <span className="font-medium">
                      {((parseFloat(activeChallenge.currentProfit) / parseFloat(activeChallenge.profitTarget)) * 100).toFixed(1)}%
                    </span>
                  </div>
                  <Progress
                    value={(parseFloat(activeChallenge.currentProfit) / parseFloat(activeChallenge.profitTarget)) * 100}
                    className="h-4"
                    data-testid="progress-profit-target"
                  />
                </div>

                {!!activeChallenge.requirements && (
                  <div className="space-y-3">
                    <h3 className="font-semibold text-sm">Requirements</h3>
                    <div className="space-y-2">
                      {Object.entries(activeChallenge.requirements as Record<string, boolean>).map(
                        ([requirement, met]) => (
                          <div
                            key={requirement}
                            className="flex items-center gap-2 text-sm"
                            data-testid={`requirement-${requirement}`}
                          >
                            {met ? (
                              <CheckCircle2 className="h-4 w-4 text-chart-2" />
                            ) : (
                              <div className="h-4 w-4 rounded-full border-2 border-muted-foreground" />
                            )}
                            <span className={met ? "text-foreground" : "text-muted-foreground"}>
                              {requirement}
                            </span>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Trophy className="h-16 w-16 text-muted-foreground mb-4" />
                <p className="text-lg font-medium">No Active Challenge</p>
                <p className="text-sm text-muted-foreground mt-2">
                  Start a challenge to track your progress
                </p>
              </CardContent>
            </Card>
          )}

          {challenges.length > 0 && (
            <Card data-testid="card-challenge-history">
              <CardHeader>
                <CardTitle>Challenge History</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {challenges.map((challenge) => (
                    <div
                      key={challenge.id}
                      className="flex items-center justify-between p-4 rounded-md bg-muted/50"
                      data-testid={`history-challenge-${challenge.id}`}
                    >
                      <div>
                        <p className="font-medium">Phase {challenge.phase}</p>
                        <p className="text-sm text-muted-foreground">
                          Started: {new Date(challenge.startDate).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <Badge className={`${getStatusColor(challenge.status)} text-xs mb-2`}>
                          {challenge.status}
                        </Badge>
                        <p className="text-sm text-muted-foreground">
                          ${parseFloat(challenge.currentProfit).toFixed(2)} / $
                          {parseFloat(challenge.profitTarget).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
