import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Account, AiAnalyticsReport } from "@shared/schema";
import { AccountSelector } from "@/components/account-selector";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Loader2, Brain, Check, TrendingUp, Clock, Calendar, Lightbulb, Activity } from "lucide-react";

interface AnalyticsData {
  summary: string;
  tradingPatterns: Array<{ pattern: string; description: string; impact: string }>;
  behavioralInsights: Array<{ insight: string; evidence: string; severity: string }>;
  performanceByTimeOfDay: Array<{ hour: number; winRate: number; avgPL: number; tradeCount: number }>;
  performanceByDayOfWeek: Array<{ day: string; winRate: number; avgPL: number; tradeCount: number }>;
  improvementSuggestions: string[];
}

function getImpactVariant(impact: string) {
  switch (impact) {
    case "positive":
      return "default" as const;
    case "negative":
      return "destructive" as const;
    default:
      return "secondary" as const;
  }
}

function getSeverityVariant(severity: string) {
  switch (severity) {
    case "critical":
      return "destructive" as const;
    case "warning":
      return "outline" as const;
    default:
      return "secondary" as const;
  }
}

export default function AiAnalytics() {
  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null);
  const { toast } = useToast();

  const { data: accounts = [], isLoading: accountsLoading } = useQuery<Account[]>({
    queryKey: ["/api/accounts"],
  });

  const { data: reports = [], isLoading: reportsLoading } = useQuery<AiAnalyticsReport[]>({
    queryKey: [`/api/ai-analytics/${selectedAccountId}`],
    enabled: !!selectedAccountId,
  });

  const generateMutation = useMutation({
    mutationFn: async (accountId: string) => {
      return await apiRequest("POST", `/api/ai-analytics/${accountId}/generate`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/ai-analytics/${selectedAccountId}`] });
      toast({ title: "Analysis Complete", description: "AI analytics report has been generated." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  useEffect(() => {
    if (!selectedAccountId && accounts.length > 0) {
      setSelectedAccountId(accounts[0].id);
    }
  }, [accounts, selectedAccountId]);

  const latestReport = reports[0];
  const analyticsData: AnalyticsData | null = latestReport
    ? {
        summary: latestReport.summary,
        tradingPatterns: (latestReport.insights as any)?.tradingPatterns || [],
        behavioralInsights: (latestReport.insights as any)?.behavioralInsights || [],
        performanceByTimeOfDay: (latestReport.metrics as any)?.performanceByTimeOfDay || [],
        performanceByDayOfWeek: (latestReport.metrics as any)?.performanceByDayOfWeek || [],
        improvementSuggestions: (latestReport.recommendations as any) || [],
      }
    : null;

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

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h1 className="text-2xl font-semibold" data-testid="text-analytics-title">
          Advanced AI Analytics
        </h1>
        <div className="flex items-center gap-3 flex-wrap">
          <AccountSelector
            accounts={accounts}
            selectedAccountId={selectedAccountId}
            onAccountChange={setSelectedAccountId}
          />
          <Button
            onClick={() => selectedAccountId && generateMutation.mutate(selectedAccountId)}
            disabled={!selectedAccountId || generateMutation.isPending}
            data-testid="button-generate-analysis"
          >
            {generateMutation.isPending ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Brain className="h-4 w-4 mr-2" />
            )}
            {generateMutation.isPending ? "Generating..." : "Generate AI Analysis"}
          </Button>
        </div>
      </div>

      {!analyticsData && !reportsLoading && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <Brain className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No Analysis Reports Yet</h3>
            <p className="text-muted-foreground max-w-md">
              Select an account and click "Generate AI Analysis" to get comprehensive trading insights, pattern detection, and behavioral analysis.
            </p>
          </CardContent>
        </Card>
      )}

      {reportsLoading && (
        <div className="grid gap-4 lg:grid-cols-2">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      )}

      {analyticsData && (
        <div className="space-y-6">
          <Card data-testid="card-summary">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Performance Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {analyticsData.summary}
              </p>
              {latestReport && (
                <p className="text-xs text-muted-foreground mt-4">
                  Generated: {new Date(latestReport.createdAt).toLocaleString()}
                </p>
              )}
            </CardContent>
          </Card>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card data-testid="card-patterns">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Trading Patterns
                </CardTitle>
              </CardHeader>
              <CardContent>
                {analyticsData.tradingPatterns.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No patterns detected.</p>
                ) : (
                  <div className="space-y-3">
                    {analyticsData.tradingPatterns.map((p, i) => (
                      <div key={i} className="p-3 rounded-md bg-muted/50 space-y-1">
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <span className="font-medium text-sm">{p.pattern}</span>
                          <Badge variant={getImpactVariant(p.impact)} className="text-xs">
                            {p.impact}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">{p.description}</p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card data-testid="card-insights">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="h-5 w-5" />
                  Behavioral Insights
                </CardTitle>
              </CardHeader>
              <CardContent>
                {analyticsData.behavioralInsights.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No behavioral insights detected.</p>
                ) : (
                  <div className="space-y-3">
                    {analyticsData.behavioralInsights.map((b, i) => (
                      <div key={i} className="p-3 rounded-md bg-muted/50 space-y-1">
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <span className="font-medium text-sm">{b.insight}</span>
                          <Badge variant={getSeverityVariant(b.severity)} className="text-xs">
                            {b.severity}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">{b.evidence}</p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card data-testid="card-time-performance">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Performance by Time of Day
                </CardTitle>
              </CardHeader>
              <CardContent>
                {analyticsData.performanceByTimeOfDay.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No time-based data available.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-2 pr-4 font-medium">Hour</th>
                          <th className="text-right py-2 px-4 font-medium">Win Rate</th>
                          <th className="text-right py-2 px-4 font-medium">Avg P/L</th>
                          <th className="text-right py-2 pl-4 font-medium">Trades</th>
                        </tr>
                      </thead>
                      <tbody>
                        {analyticsData.performanceByTimeOfDay.map((row, i) => (
                          <tr key={i} className="border-b last:border-b-0">
                            <td className="py-2 pr-4 text-muted-foreground">{String(row.hour).padStart(2, "0")}:00</td>
                            <td className="py-2 px-4 text-right tabular-nums">{Number(row.winRate).toFixed(1)}%</td>
                            <td className={`py-2 px-4 text-right tabular-nums ${Number(row.avgPL) >= 0 ? "text-chart-2" : "text-destructive"}`}>
                              ${Number(row.avgPL).toFixed(2)}
                            </td>
                            <td className="py-2 pl-4 text-right tabular-nums">{row.tradeCount}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card data-testid="card-day-performance">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Performance by Day of Week
                </CardTitle>
              </CardHeader>
              <CardContent>
                {analyticsData.performanceByDayOfWeek.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No day-based data available.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-2 pr-4 font-medium">Day</th>
                          <th className="text-right py-2 px-4 font-medium">Win Rate</th>
                          <th className="text-right py-2 px-4 font-medium">Avg P/L</th>
                          <th className="text-right py-2 pl-4 font-medium">Trades</th>
                        </tr>
                      </thead>
                      <tbody>
                        {analyticsData.performanceByDayOfWeek.map((row, i) => (
                          <tr key={i} className="border-b last:border-b-0">
                            <td className="py-2 pr-4 text-muted-foreground">{row.day}</td>
                            <td className="py-2 px-4 text-right tabular-nums">{Number(row.winRate).toFixed(1)}%</td>
                            <td className={`py-2 px-4 text-right tabular-nums ${Number(row.avgPL) >= 0 ? "text-chart-2" : "text-destructive"}`}>
                              ${Number(row.avgPL).toFixed(2)}
                            </td>
                            <td className="py-2 pl-4 text-right tabular-nums">{row.tradeCount}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <Card data-testid="card-suggestions">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Check className="h-5 w-5" />
                Improvement Suggestions
              </CardTitle>
            </CardHeader>
            <CardContent>
              {analyticsData.improvementSuggestions.length === 0 ? (
                <p className="text-sm text-muted-foreground">No suggestions available.</p>
              ) : (
                <div className="space-y-3">
                  {analyticsData.improvementSuggestions.map((suggestion, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <Check className="h-4 w-4 mt-0.5 text-chart-2 shrink-0" />
                      <p className="text-sm">{suggestion}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
